# The third helping: how the night is explained at the start, how everybody gets from one floor to the next, what the hotel makes of people who
# always say yes or always say no, and what each ending looks like afterwards. Read into direct.py after moments2.py.
GANG = ('dee', 'marcus', 'rosalind', 'toby'); QUIET = dict(dee='rest', marcus='grit', rosalind='smile', toby='grit', kid='rest'); STAFFED = dict(dee='deex', marcus='marcusx', rosalind='rosalindx', toby='tobyx')
def gang(*but): return [w for w in GANG if w not in but and there(w)]
def cast_guest(n): w = f'guest{n}'; U.CAST.get(w) or U.guest(n, n not in (21, 25, 27)); return w
def walker(sh, w, path, keys=(), z=None, q=None, walk=5.2, **kw):
    """Somebody on the move. path(t) -> x, y, turn; z(t) if the floor is not flat."""
    k = dict(down, turn=0, at=(0, 0, z(0) if z else 0), walk=walk, nod=(-1, 0, 0), look=(0, 0, 0)); br, ld, hd, qm, g, tr, pa = M[dict(marcus='scared', dee='uneasy', rosalind='dry', toby='worried').get(base(w), 'eerie')]; L0 = U.CAST[w]['lids']; k.update(brow=br, lid=(max(-4, L0[0] + ld[0]), L0[1] + ld[1], L0[2] + ld[2]))
    if w == 'marcus': k.update(aL=(.09, -.28, .98), aR=(-.08, -.29, .95), pL=IN, pR=IN, hL='claw', hR='claw'); kw.setdefault('carry', 1)
    ks = [(0, k), *keys]
    if z: ks[0][1]['w'] = dict(at=16); ks += [(i / 6, dict(at=(0, 0, z(i / 6)))) for i in range(1, int(sh.T * 6) + 1)]
    return act(w, ks, sh, q or QUIET.get(w, 'rest'), ride=path, **kw)
def line(w, x, y0, v, turn=180): return lambda t: (x, y0 + v * t, turn)
def guest_at(sh, n, x, y, t, keys=(), q='smile', first=None, **kw): w = cast_guest(n); return act(w, [(0, {**dict(down, at=(x, y, 0), turn=t, nod=(-4, 0, 5 * (-1) ** n), lid=(30, -28, 5)), **(first or {})}), *keys], sh, q, stare=1, pant=.8, seed=n, **kw)
def ends(sh, k=1.25): return ending(sh, sh.T - k, sh.T - .25)
def also(sh, tick, ap, full=False):
    """One more thing that moves, on top of whatever moves already."""
    t0, a0 = sh.tick, sh.apply; sh.tick = lambda t: (t0(t) if t0 else 0, tick(t)); sh.apply = lambda x: (a0 and a0(x[0]), ap(x[1])); sh.full = sh.full or full; return sh
# ---------------------------------------------------------------- the model, and the way through it
def lantern_at(P, u):
    """A point u of the way along a path, by length."""
    ds = [math.dist(a, b) for a, b in zip(P, P[1:])]; d = u * sum(ds)
    for (a, b), l in zip(zip(P, P[1:]), ds):
        if d <= l: q = d / l if l else 0; return (a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q)
        d -= l
    return P[-1]
@moment('map_lift', 'map_stairs', 'map_ball', 'map_chute', 'map_dine1', 'map_dine2', 'map_spa', 'map_back', 'map_up', at='cutaway')
def _(b, place):
    """A lantern goes the way they are about to go, and leaves crumbs of light."""
    b['set'] = 'cutaway'; T = b['len']; sh = Shot(T, place); n = b['act'][4:]; P = L.WAY[n]; ds = sum(math.dist(a, c) for a, c in zip(P, P[1:])); N = max(3, int(ds / .085)); cr = K.glow((1, .70, .30), 11); crumbs = [ball((x, -.06, z), .013, cr) for x, z in (lantern_at(P, (i + .5) / N) for i in range(N))]; lan, hal = place['lantern']
    xs, zs = [p[0] for p in P], [p[1] for p in P]; mid = V(((min(xs) + max(xs)) / 2, 0, (min(zs) + max(zs)) / 2)); wide = max(2.35, max(xs) - min(xs) + 1.5, (max(zs) - min(zs) + 1.1) * 1.78); dist = wide * 34 / 36 + .1; cam = G.camera((mid.x * .8, -dist - .3, mid.z + .35), (mid.x, .2, mid.z), 34, 5, (mid.x, .15, mid.z), .6); c0 = V(cam.location); aim0 = V((mid.x, .2, mid.z)); sh.full = True; u = lambda t: ez((t - .30) / (T - .95)); car = place['car']; z0 = P[2][1] if n == 'lift' else 0; sh.tick = lambda t: round(u(t), 3)
    def ap(q):
        x, z = lantern_at(P, q); lan.location = (x, -.10, z); hal.location = (x, -.20, z + .04); cam.location = c0 + V(((x - mid.x) * .20, .30 * q, (z - mid.z) * .16)); G.look(cam, aim0 + V(((x - mid.x) * .30, 0, (z - mid.z) * .25)))
        for i, o in enumerate(crumbs): o.hide_render = (i + .5) / N > q + .001
        if n == 'lift': car.location.z = max(0, min(L.FLOORS['four'] - L.FLOORS['G'], z - z0))
    if n in ('chute', 'ball'): car.location.z = L.FLOORS['four'] - L.FLOORS['G']
    sh.apply = ap; return sh
def planning(b, place, sh):
    """The model on its table in the lobby. It is lit from inside, and so are they."""
    w = L.wood((.36, .21, .13)); X, Y, Z0 = .30, 1.42, .78; box((X, Y + .12, .74), (2.02, .84, .06), w, bevel=.012); [box((X + a * .92, Y + .12 + c * .34, .36), (.07, .07, .72), w) for a in (-1, 1) for c in (-1, 1)]; r = L.dolls((X, Y, Z0 + .055), .30, 1)
    light('AREA', (-1.3, -.9, 2.1), (X, Y, 1.2), 17, (.45, .56, 1), .7); light('AREA', (1.9, -.4, 2.2), (X + .8, Y + .5, 1.3), 22, (1, .72, .46), .4); return r, (X, Y, Z0 + .055)
def pulse(r, room, ts, k=5.):
    ls = r['lamps'][room]; e = [o.data.energy for o in ls]; f = lambda t: round(max([0.] + [S(min(1, (t - a) / .7) * 3.14159) for a in ts if 0 < t - a < .7]), 1); return f, lambda v: lights_on(ls, e, 1 + k * v)
@moment('map_plan')
def _(b, place):
    sh = Shot(length(b), place); r, (X, Y, Z0) = planning(b, place, sh); d = cut(b)[2]; m = (1.42, 1.22, -24); place['marks'] = dict(place['marks'], marcus=(-.86, 1.86, 30), dee=m, model=(X, Y, 1.2)); pt = lambda x, z: dict(aR=(-.36, -.40, z), hR='point', pR=FLOOR, fR=(-.9, -.35, 0), eR=(-.6, .1, .9))
    say(b, 'dee', place, m, sh, 'marcus', extra=[(LEAD + .05, pt(0, .94)), (LEAD + d * .30, dict(aR=(-.34, -.42, 1.26), nod=(-2, 26, 2), look=(18, -2, 0))), (LEAD + d * .62, dict(aR=(-.36, -.40, 1.30), nod=(-3, 30, 4))), (LEAD + d * .80, dict(aR=(-.14, -.34, 1.0), hR='open', pR=UP, fR=(0, -.3, .3)))]); there('marcus') and sh.still.append(bystander('marcus', place, place['marks']['marcus'], 'model')); G.camera((.22, -1.62, 1.42), (.36, 1.6, 1.22), 32, 3.2, (.9, 1.45, 1.3), .8); keylight('lobby', m, 1.29, -1, 1.2); f, ap = pulse(r, 'suite', (LEAD + d * .34, LEAD + d * .50, LEAD + d * .74)); sh.tick, sh.apply = f, ap; return sh
@moment('map_look')
def _(b, place):
    sh = Shot(length(b), place); r, (X, Y, Z0) = planning(b, place, sh); d = cut(b)[2]; m = (-.86, 1.62, 24); place['marks'] = dict(place['marks'], toby=m, model=(X, Y, 1.35)); say(b, 'toby', place, m, sh, 'model', first=dict(nod=(-6, 14, 4)), extra=[(LEAD + d * .40, dict(aL=(.44, -.38, .98), hL='point', pL=FLOOR, fL=(.9, -.3, 0), eL=(.6, .1, .85), nod=(-12, 16, 3), look=(12, -10, 0))), (LEAD + d * .70, dict(aL=(.46, -.38, 1.42), nod=(-1, 20, 6), look=(16, 2, 0), w=dict(aL=7)))]); G.camera((-.30, -.80, 1.36), (-.18, 1.5, 1.28), 38, 3.4, (-.6, 1.42, 1.3), -1); keylight('lobby', m, 1.32, 1, .7); f1, a1 = pulse(r, 'lobby', (LEAD + d * .44,), 2.6); f2, a2 = pulse(r, 'suite', (LEAD + d * .74, LEAD + d * .92)); sh.tick = f1; sh.apply = a1; return also(sh, f2, a2)
# ---------------------------------------------------------------- what happened here, before anybody opens a door
@moment('advert')
def _(b, place):
    """His face, his water, his voice: an advertisement in an empty lobby."""
    sh = Shot(length(b) + .4, place); X, Y = .25, 3.4; br = K.brass(.2); box((X, Y, 1.30), (1.16, .05, 1.62), L.wood((.30, .17, .10)), bevel=.012); pp = K.G('poster'); n = pp.noise(1.1, 3); pp.set(Base_Color=pp.ramp(n, (.3, (.05, .34, .33)), (.7, (.10, .52, .48))), Roughness=.6); box((X, Y - .028, 1.30), (1.04, .01, 1.50), pp.m, bevel=0); [box((X + s * .44, Y + .10, .28), (.05, .30, .56), L.wood((.30, .17, .10))) for s in (-1, 1)]; cr = K.paint((.94, .90, .76), .6, 0); G.word('COME FOR THE SEA.', (X, Y - .04, 1.94), .088, cr, extrude=.003); G.word('STAY FOR THE WATER.', (X, Y - .04, .66), .078, cr, extrude=.003); G.word('BELVEDERE SPA', (X, Y - .04, .575), .050, K.paint((.95, .74, .30), .5, 0), extrude=.002)
    G.light('AREA', (X, 2.75, .3), (X, Y, 1.2), 9, (.5, 1, .92), .5); p = actor('vane'); p.root.scale = (1.02, .10, 1.02); give(p, 'sample', 1, (0, -.012, .0), plumb=True); act('vane', [(0, dict(at=(X, 3.30, .16), turn=0, nod=(2, 0, 5), look=(0, 0, 0), lid=(16, -26, -4), aR=(-.17, -.38, 1.10), hR='grip', pR=LEFT, aL=(.10, -.24, .90), pL=IN))], sh, 'grin', still=True, show=('sample',)); box((X, 3.28, .08), (1.10, .34, .16), L.wood((.30, .17, .10)), bevel=.012); light('AREA', (X - .7, 1.7, 1.9), (X, 3.3, 1.2), 26, (1, .84, .62), .4)
    w = L.wood((.36, .21, .13)); box((X, 2.35, .56), (1.5, .40, .05), w, bevel=.012); [box((X + a * .68, 2.35 + c * .15, .27), (.05, .05, .54), w) for a in (-1, 1) for c in (-1, 1)]; [goods('sample')[0].__setattr__('location', (X - .52 + i * .26, 2.32 + .05 * (i % 2), .61)) for i in range(5)]; G.camera((X - .62, .10, 1.10), (X + .02, 3.4, 1.17), 38, 3.2, (X, 3.25, 1.25), -1); cam = bpy.context.scene.camera; c0 = V(cam.location); T = sh.T; sh.full = True
    ls = [o for o in bpy.data.objects if o.type == 'LIGHT']; ls, e = storm(place); sh.tick = lambda t: (round(t / T, 3), flash(t, (T * .62, T * .70))); sh.apply = lambda x: (setattr(cam, 'location', c0 + V((.16 * x[0], .46 * x[0], .05 * x[0]))), lights_on(ls, e, 1 + 7 * x[1])); return sh
@moment('fl_ribbon', at='spa')
def _(b, place):
    """Tuesday. He cuts the ribbon; they all go in."""
    b['set'] = 'spa'; T = b['len']; sh = Shot(T, place); place['lounger'].location.x = 3.4; rd = L.velvet((.70, .03, .06)); half = [L.group(lambda s=s: tube([[(0, 0, 0), (s * .8, .02, -.05), (s * 1.7, 0, .0)]], .032, rd), 'ribbon') for s in (-1, 1)]
    for h, s in zip(half, (-1, 1)): h.location = (.10, 2.02, 1.0)
    bow = [ball((.10 + s * .10, 1.99, 1.0), .075, rd, (1.3, .5, .9)) for s in (-1, 1)]; act('vane', [(0, dict(down, at=(.02, 1.52, 0), turn=-8, nod=(0, 0, 4), look=(0, 0, 0), aR=(-.26, -.34, 1.06), hR='claw', pR=LEFT, aL=(.30, -.28, 1.10), hL='open', pL=UP)), (1.05, dict(aR=(-.12, -.10, 1.02), w=dict(aR=20))), (1.5, dict(aL=(.42, -.20, 1.30), aR=(-.42, -.20, 1.30), hL='open', hR='open', pL=UP, pR=UP, nod=(6, 0, 0), quiet='grin'))], sh, 'smile')
    for i, (x, t) in enumerate(((-1.25, 168), (-.70, 174), (.82, 186), (1.35, 192))): n = 20 + i * 2; w = cast_guest(n); act(w, [(0, dict(down, at=(x, 2.75, 0), turn=0, nod=(0, 0, 0))), (1.6, dict(aL=(.30, -.10, 1.44), aR=(-.30, -.10, 1.44), hL='open', hR='open', pL=OUT, pR=OUT, quiet='grin')), (2.1, dict(turn=t, walk=4, at=(x * .9, 3.4, -.35), w=dict(at=2.6, turn=7)))], sh, 'smile', seed=i + 1)
    G.camera((-.42, -1.65, 1.52), (.08, 2.4, .98), 29, 3, (.05, 1.6, 1.2), 1); light('AREA', (-1.2, -.6, 2.4), (0, 1.8, 1.0), 74, (1, .82, .60), .5); light('AREA', (1.8, .2, 2.2), (.2, 2.6, 1.0), 40, (.4, 1, .9), .6); sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        flow(place, t * .10); u = max(0, t - 1.10)
        for h, s in zip(half, (-1, 1)): h.location = (.10 + s * min(.5, u * .9), 2.02, max(.05, 1.0 - 2.6 * u * u)); h.rotation_euler.y = s * min(.5, u * 1.1)
        for i, o in enumerate(bow): o.hide_render = t > 1.10
    sh.apply = ap; return sh
@moment('fl_beds', at='bedroom')
def _(b, place):
    """Thursday night. One of them sits up without using anything to do it."""
    b['set'] = 'bedroom'; T = length(b); sh = Shot(T, place); bx, by, _z = place['bed']; place['sheet'].hide_render = True; w = cast_guest(24); q = K.cloth('quatrefoil_jacquard_fabric', (.40, .10, .14), .30, .5, .8, .3, .5); L.sculpt(lambda P_: S_.smin(S_.box(P_, (0, 0, 0), (.62, .72, .08), .06), S_.ell(P_, (0, .0, .06), (.25, .62, .15)), .10) + S_.lumps(P_, .006, 14, 3), q, (-.70, -.82, -.12), (.70, .82, .24), .012, (bx, by - .36, .60)); t1 = T * .52; lie = dict(down, at=(bx, by - .62, .54), turn=0, tip=-90, nod=(-6, 0, 0), look=(0, 0, 0), lid=(-20, -20, 0), aL=(.16, -.10, .66), aR=(-.16, -.10, .66), hL='flat', hR='flat')
    act(w, [(0, lie), (t1 - .35, dict(lid=(54, -44, 0))), (t1 + .10, dict(tip=-22, at=(bx, by + .02, .26), sink=.30, feet=(-.40, .04), w=dict(tip=3.2, at=3.2, sink=4))), (t1 + 1.15, dict(nod=(-4, 26, 6), look=(20, 0, 0), quiet='smile', w=dict(nod=3)))], sh, 'rest', stare=1, pant=.4); G.camera((-1.15, -.72, 1.34), (.52, 2.3, .86), 33, 2.8, (bx, by - .1, .9), -1.5); light('AREA', (-.9, .3, 2.2), (bx, by, .8), 15, (1, .70, .42), .4); light('AREA', (2.0, .8, 2.0), (bx, by, .8), 62, (.36, .56, 1), .5); lamp = [o for o in bpy.data.objects if o.type == 'LIGHT' and abs(o.data.energy - 26) < .1]; e = [o.data.energy for o in lamp]; sh.full = True; sh.tick = lambda t: .12 if t1 - .55 < t < t1 - .30 or t1 - .15 < t < t1 else 1.; sh.apply = lambda k: lights_on(lamp, e, k); return sh
@moment('fl_work', at='corridor')
def _(b, place):
    """Down the passage they come, each with something to do."""
    b['set'] = 'corridor'; T = length(b); sh = Shot(T, place); place['trolley'].location = (.86, 11, 0); halllight(); light('AREA', (0, 8.8, 2.2), (0, 5, .8), 100, (.2, .95, .5), .8); v = .74
    job = [(20, 'case', -.42, 2.6), (22, 'towel', .40, 3.1), (23, 'tray', -.30, 4.0), (24, 'case', .46, 4.6), (26, 'mop', -.44, 5.5), (28, 'towel', .30, 6.0), (25, 'case', -.20, 6.9), (27, 'tray', .42, 7.5)]
    for n, g, x, y in job:
        w = cast_guest(n); p = actor(w); give(p, g, 1, dict(case=(0, 0, -.02), towel=(.10, -.04, .05), tray=(0, -.02, .035), mop=(.05, -.02, .06))[g], (4, 13, 0) if g == 'mop' else None, plumb=True); k = dict(case=dict(aR=(-.26, -.02, .60), hR='grip'), towel=dict(aL=(.10, -.32, .92), aR=(-.10, -.32, .92), pL=UP, pR=UP, hL='flat', hR='flat'), tray=dict(aR=(-.30, -.27, 1.07), hR='flat', pR=UP, fR=(0, -1, .2), eR=(-.55, .1, .7)), mop=dict(aL=(.29, -.31, .98), aR=(.25, -.32, .78), pL=RIGHT, pR=LEFT, hL='grip', hR='grip'))[g]
        act(w, [(0, dict(down, turn=0, walk=4.4, nod=(-3, 0, 6 * (-1) ** n), lid=(26, -28, 5), **k)), (1.2 + .3 * (n % 4), dict(nod=(-2, 14 * (-1) ** n, 7 * (-1) ** n), w=dict(nod=3)))], sh, 'smile', ride=lambda t, x=x, y=y: (x + .02 * S(t * 2 + y), y - v * t + (0 if y - v * t > .0 else 0), 0), carry=1, stare=1, pant=.8, show=(g,), seed=n)
    G.camera((-.08, -1.35, 1.34), (.02, 3.4, 1.05), 34, 2.8, (0, 2.0, 1.2), 1); return sh
def lone_shoe(at, turn):
    p = actor('visitor'); q = p.limbs[0]['shoe']; o = q.copy(); bpy.context.scene.collection.objects.link(o); o.parent = None; [setattr(c, 'hide_render', True) for c in p.root.children_recursive]; o.hide_render = False; o.scale = (1.25,) * 3; o.rotation_euler = (0, 0, turn * D); o.matrix_parent_inverse.identity(); o.location = (0, 0, 0); bpy.context.view_layer.update()
    c = [o.matrix_world @ V(v) for v in o.bound_box]; o.location = (at[0] - sum(v.x for v in c) / 8, at[1] - sum(v.y for v in c) / 8, .002 - min(v.z for v in c)); return o
@moment('fl_bag', at='corridor4')
def _(b, place):
    """The bag, and nothing else but one shoe."""
    b['set'] = 'corridor4'; T = length(b); sh = Shot(T, place); place['trolley'].location = (.92, 9.8, 0); L.case((.02, 2.35, .37), 12, (.18, .11, .07), (.50, .17, .35)); lone_shoe((-.50, 1.92), 58); G.word('W. PIKE', (.0, 2.262, .17), .046, K.brass(.15, (.86, .70, .36)), 12, extrude=.001); G.splat((-.30, 2.2, .012), .15, 6, (1.1, .7), drops=5); [G.splat((-.32 + .05 * (i % 2), 2.7 + i * .52, .012), .09, 10 + i, (.5, 2.2), drops=3) for i in range(6)]
    G.camera((-.36, .02, .42), (.02, 2.9, .56), 34, 2.4, (0, 2.3, .3), -2); light('AREA', (-.7, .5, 2.0), (0, 2.3, .2), 40, (1, .72, .46), .3); far = light('AREA', (0, 8.6, 2.3), (0, 5.5, .6), 130, (.42, .52, 1), .7); ws = [o for o in bpy.data.objects if o.type == 'LIGHT' and o is not far]; e = [o.data.energy for o in ws]; act('guest', [(0, dict(down, at=(.05, 7.6, 0), turn=180, nod=(0, 0, 0), gone=True)), (T * .72, dict(gone=False)), (T * .72 + .01, dict(turn=180))], sh, 'smile', stare=1, pant=.3); sh.full = True; on = lambda t: .10 if T * .70 < t < T * .76 or T * .80 < t < T * .83 else 1.; sh.tick = on; sh.apply = lambda k: lights_on(ws, e, k); return sh
# ---------------------------------------------------------------- getting there
@moment('passage')
def _(b, place):
    """Away from the glass, past the desk, and through to the back."""
    T = b['len']; sh = Shot(T, place); doorlight(0); light('AREA', (-1.0, -1.0, 2.4), (.1, 1.2, 1.1), 48, WARM, .5); light('AREA', (1.8, .4, 1.4), (.1, 1.4, 1.1), 16, GREEN, .5); guests(place, [(-.10, 6.85, 4), (.56, 6.80, -6), (.22, 7.25, 0)], sh=sh, seed=4, quiet='smile')
    for i, w in enumerate(gang()): x = (-.18, .42, -.52, .16)[i]; y0 = 2.6 + .62 * i; walker(sh, w, (lambda x, y0: lambda t: (x + .10 * S(t * 1.1 + y0), y0 - .98 * t, 3))(x, y0), [(.9 + .35 * i, dict(nod=(0, 40 * (-1) ** i, 0), look=(22 * (-1) ** i, 0, 0), body=(2, 0, 14 * (-1) ** i), w=dict(nod=5, body=5))), (1.8 + .3 * i, dict(nod=(-2, 0, 0), look=(0, 0, 0), body=(4, 0, 0)))], walk=6)
    G.camera((.55, -1.75, 1.40), (.02, 3.2, 1.10), 31, 2.6, (0, 1.8, 1.2), -1.5); ls, e = storm(place); sh.tick = lambda t: flash(t, (.75, 2.35)); sh.apply = lambda x: lights_on(ls, e, 1 + 8 * x); return sh
@moment('tolift')
def _(b, place):
    T = b['len']; sh = Shot(T, place); halt = 1.75
    for i, w in enumerate(gang()): x1 = (-.10, .55, -.72, 1.08)[i]; x0 = x1 + 2.6; y = (-.25, -.10, .05, -.42)[i]; f = lambda t, x0=x0, x1=x1, y=y, i=i: (x0 + (x1 - x0) * ez((t - .12 * i) / halt), y, -90 - 82 * ez((t - halt + .35 - .1 * i) / .5)); walker(sh, w, f, [(halt - .1 + .1 * i, dict(walk=0)), (halt + .3, dict(nod=(12, 0, 0), look=(0, 8, 0))), *([(halt + .15, dict(aR=(-.46, -.34, 1.02), hR='point', pR=FLOOR, fR=(-.4, -.8, 0))), (halt + .55, dict(aR=down['aR'], hR='relaxed'))] if i == 0 else [])], walk=6)
    G.camera((-.70, -3.05, 1.62), (.10, 1.4, 1.36), 29, 3, (.1, 0, 1.3), 1); light('AREA', (-2.0, -2.0, 2.4), (.1, 0, 1.1), 46, WARM, .5); light('AREA', (2.4, -1.4, 1.8), (.2, 0, 1.1), 22, GREEN, .5); n = place['needle']; lit = K.glow((1, .55, .15), 6); place['buttons'][0].data.materials[0] = lit; sh.movers = [n]; sh.tick = lambda t: round(-60 + 30 * ez((t - halt - .5) / 1.0)); sh.apply = lambda a: setattr(n.rotation_euler, 'y', a * D); return sh
def underlights(ys, side=-1, W=1.25): return [(box((side * (W - .055), y, .012), (.05, .70, .022), K.glow((1, .62, .26), 9), bevel=0), light('AREA', (side * (W - .09), y, .05), (0, y, 0), 7, (1, .64, .32), .6, size_y=.04)) for y in ys]
@moment('tiptoe')
def _(b, place):
    """Past the doors. The lights come on under them one at a time."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 9.6, 0); un = underlights((.75, 2.80, 4.85), -1) + underlights((1.0, 3.05, 5.1), 1); [setattr(o, 'hide_render', True) or setattr(l, 'hide_render', True) for o, l in un]; light('AREA', (-.3, -.6, 2.3), (0, 1.8, .9), 42, (1, .72, .46), .4)
    for i, w in enumerate(gang()): x = (-.10, .36, -.42, .14)[i]; walker(sh, w, line(w, x, 1.35 + .62 * (3 - i) * .9, .62), [(0, dict(sink=.05, body=(8, 0, 0), aL=(.32, -.22, 1.0), aR=(-.32, -.22, 1.0), pL=FLOOR, pR=FLOOR, hL='open', hR='open')), (1.4 + .25 * i, dict(nod=(0, 50 * (-1) ** i, 0), look=(24 * (-1) ** i, 0, 0), w=dict(nod=6))), (2.3 + .2 * i, dict(nod=(0, 0, 0), look=(0, 0, 0)))], walk=3.6)
    G.camera((-.20, -.85, .72), (.03, 4.0, .92), 31, 3, (0, 2.6, .9), 1.5); on = (.55, 1.15, 1.9, .95, 1.6, 2.4); sh.full = True; sh.tick = lambda t: tuple(t > a for a in on)
    def ap(q):
        for (o, l), k in zip(un, q): o.hide_render = l.hide_render = not k
    sh.apply = ap; return sh
def slipper(at, turn, col, cl='terry_cloth'):
    def mk(): c = K.cloth(cl, col, .2, .8, grey=.6); L.sculpt(lambda P: S_.smin(S_.box(P, (0, 0, .012), (.034, .105, .006), .012), S_.ell(P, (0, -.055, .026), (.046, .062, .034)), .02), c, (-.07, -.14, -.02), (.07, .14, .08), .005)
    e = L.group(mk, 'slipper'); e.location = at; e.rotation_euler.z = turn * D; return e
@moment('slippers')
def _(b, place):
    """Four pairs, put out for them. Somebody has asked their names."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 9.6, 0); X = -1.0; un = underlights((2.80,), -1); names = ('DEE', 'MARCUS', 'ROSALIND', 'TOBY'); cols = ((.90, .86, .78), (.60, .44, .74), (.80, .22, .22), (.62, .82, .78)); pc = K.paint((.92, .88, .76), .7, 0); ik = K.paint((.06, .05, .10), .6, 0)
    for i, (n, c) in enumerate(zip(names, cols)): y = 2.34 + .32 * i; [slipper((X + .50, y + q * .062, .01), 90 + 5 * q, c) for q in (-1, 1)]; o = box((X + .22, y, .060), (.004, .25, .115), pc, (0, -16, 0), .001); G.word(n, (X + .234, y, .061), .056 if n != 'ROSALIND' else .040, ik, 90, extrude=.0005, tilt=74)
    G.camera((.92, 2.05, .74), (-.62, 2.86, .05), 40, 2.6, (-.62, 2.80, .05), -1.5); light('AREA', (.7, 1.9, 1.7), (-.6, 2.8, .05), 60, (1, .74, .48), .3); light('AREA', (.6, 4.0, .9), (-.6, 2.8, .05), 34, (.5, .5, 1), .4); feet = [box((-1.19, 2.80, .013), (.06, .13, .030), K.paint((.01, .01, .01), .9, 0), bevel=0) for _ in (0, 1)]; sh.movers = feet; sh.tick = lambda t: round(min(0, -.9 + 1.0 * t) if t < 2.4 else .0, 2); sh.apply = lambda u: [setattr(o.location, 'y', 2.80 + (.10 if i else -.10) + u) for i, o in enumerate(feet)]; return sh
@moment('peepers')
def _(b, place):
    """At every door, somebody with an ear to it. On the outside."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 10.6, 0); light('AREA', (-.2, -.6, 2.3), (0, 2.4, 1.1), 48, (1, .72, .46), .4); light('AREA', (0, 8.6, 2.2), (0, 5, 1), 80, (.42, .50, 1), .8)
    for i, (s, y) in enumerate(((-1, 1.75), (1, 2.2), (-1, 3.6), (1, 4.0), (-1, 5.4), (1, 5.9), (-1, 7.1))): t0 = .7 + .30 * i; guest_at(sh, 20 + i, s * .86, y, 90 * s - 8 * s, [(t0, dict(turn=30 * s * -1 if 0 else (12 * -s), nod=(-3, 0, 12 * s), look=(0, 0, 0), aL=down['aL'], aR=down['aR'], w=dict(turn=5, nod=5)))], 'rest' if i % 2 else 'smile', dict(aL=(.20, -.34, 1.12), aR=(-.20, -.34, 1.12), pL=OUT, pR=OUT, hL='flat', hR='flat', fL=(0, 0, 1.2), fR=(0, 0, 1.2)))
    G.camera((-.04, -.95, 1.44), (.02, 3.6, 1.12), 33, 3, (0, 2.6, 1.2), -1.5); return sh
@moment('underdoor', at='corridor4')
def _(b, place):
    """The one door with a light on under it."""
    b['set'] = 'corridor4'; T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 9.6, 0); un = underlights((2.80,), -1); br = K.brass(.2); box((-1.160, 2.80, 1.985), (.012, .34, .16), br, bevel=.004); G.word('408', (-1.150, 2.80, 1.985), .11, K.paint((.05, .03, .02), .5, 0), 90, extrude=.002); pap = K.paint((.92, .88, .78), .9, 0); box((-1.155, 2.80, 1.35), (.004, .26, .20), pap, (6, 0, 0), 0); ik = [K.paint(c, .7, 0) for c in ((.75, .20, .10), (.12, .30, .60), (.14, .42, .18))]; [(ball((-1.148, 2.72 + i * .08, 1.33 + h), .017, ik[i], (.2, 1, 1)), box((-1.148, 2.72 + i * .08, 1.29 + h * .5), (.003, .010, .05 + h * .7), ik[i], bevel=0)) for i, h in enumerate((.05, .01, .045))]
    stop = 1.25; ws = [w for w in gang('toby')][:3]
    for i, w in enumerate(ws): x, y1 = ((-.22, 2.18), (.34, 1.92), (.72, 2.62))[i]; walker(sh, w, (lambda x, y1, i: lambda t: (x, y1 - .95 * (1 - ez(t / (stop + .15 * i))), 180 + 70 * ez((t - stop + .1) / .45)))(x, y1, i), [(stop + .1 * i, dict(walk=0)), (stop + .4, dict(nod=(-6, 0, 0), look=(0, -8, 0)))], walk=4.4)
    G.camera((1.02, -.25, 1.30), (-.62, 2.60, 1.08), 30, 2.8, (-.4, 2.3, 1.1), -1); light('AREA', (.9, .9, 2.3), (-.2, 2.2, 1.0), 30, (.60, .58, 1), .4); light('AREA', (.3, 3.9, 2.0), (-.3, 2.4, 1.1), 30, (1, .72, .46), .4); sd = box((-1.192, 2.80, .013), (.06, .16, .030), K.paint((.01, .01, .01), .9, 0), bevel=0); sh.movers = [sd]; sh.tick = lambda t: round(3.3 - .55 * max(0, t - 1.2), 2); sh.apply = lambda y: setattr(sd.location, 'y', max(2.5, y)); return sh
def stairgang(sh, up=True, y0=.4, v=.62, xs=(-.26, .28, -.10, .34), gap=.62, turn=180):
    for i, w in enumerate(gang()): x = xs[i]; ys = y0 + gap * i if up == 'to' else y0 - gap * i; walker(sh, w, line(w, x, ys, v, turn), [(.9 + .4 * i, dict(nod=(2, 34 * (-1) ** i, 0), look=(20 * (-1) ** i, 4, 0), w=dict(nod=5))), (1.7 + .3 * i, dict(nod=(0, 0, 0), look=(0, 0, 0)))], z=lambda t, ys=ys: L.stepz(ys + v * t + .12), walk=5)
@moment('climb', at='stairwell')
def _(b, place):
    b['set'] = 'stairwell'; T = b['len']; sh = Shot(T, place); G.word('3', (-.985, 1.9, 2.55), .60, K.paint((.80, .72, .50), .7, 0), 90, extrude=.002); stairgang(sh, True, 2.05); light('AREA', (.5, -.6, 3.0), (0, 2.2, 1.6), 34, (1, .74, .48), .5); light('AREA', (-.5, -1.8, 1.9), (0, 1.4, 1.2), 64, (.46, .60, 1), .6); G.camera((.42, -2.15, .92), (-.05, 2.2, 1.95), 27, 3, (0, 1.2, 1.4), 2.5); return sh
@moment('backstairs', at='stairwell')
def _(b, place):
    """From the top, looking down. The green light is the spa."""
    b['set'] = 'stairwell'; T = b['len']; sh = Shot(T, place); place['bulb'].data.energy = 26; light('AREA', (0, -3.6, 1.6), (0, 1.0, .8), 120, (.10, 1, .82), 1.4); light('AREA', (0, 4.6, 3.9), (0, 1.8, 1.4), 26, (1, .74, .48), .5); stairgang(sh, True, 1.95, .66, turn=180); G.camera((.34, 5.05, 3.62), (-.04, 1.1, 1.30), 26, 3, (0, 2.0, 1.8), -2); return sh
@moment('lobbylight', at='stairwell')
def _(b, place):
    """The door at the top, and morning behind it."""
    b['set'] = 'stairwell'; T = b['len']; sh = Shot(T, place); place['bulb'].data.energy = 34; stairgang(sh, True, 3.05, .40, xs=(-.20, .30, -.36, .10), gap=.58); h = place['hinge']; em = place['beyond'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; gl = place['glow'].data; G.camera((-.34, -1.10, 1.30), (.05, 3.8, 2.72), 30, 3, (0, 2.8, 2.2), 1.5); light('AREA', (.5, -1.2, 2.6), (0, 2.6, 2.0), 60, (.44, .58, 1), .7); sh.full = True; sh.tick = lambda t: round(ez((t - 1.15) / 1.3), 2)
    def ap(u): h.rotation_euler.z = 74 * u * D; em.default_value = .7 + 3.6 * u; gl.energy = 16 + 170 * u
    sh.apply = ap; return sh
@moment('servicedoor')
def _(b, place):
    """A swing door, a round window, and somebody singing over a pot."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.86, 11, 0); Y = 3.35; W = 1.18; w = L.wood((.42, .26, .16)); br = K.brass(.25); G.box((0, Y + .10, 2.45), (2 * W, .12, .60), Z.damask((.12, .30, .22)), bevel=0); [box((s * (W - .10), Y + .06, 1.08), (.20, .14, 2.16), w) for s in (-1, 1)]; warm = K.glow((1, .66, .30), 2.2); box((0, Y + 1.9, 1.3), (2.3, .05, 2.6), K.paint((.70, .44, .20), .8, 0), bevel=0); inn = light('AREA', (0, Y + 1.6, 1.9), (0, 1.2, .9), 80, (1, .68, .34), 1.0)
    leaves = []
    for s in (-1, 1):
        def leaf():
            for x, z, a, c in ((-s * .49, .54, .96, 1.06), (-s * .49, 1.93, .96, .24), (-s * .12, 1.44, .24, .76), (-s * .86, 1.44, .24, .76)): box((x, 0, z), (a, .05, c), w, bevel=.006)
            bpy.ops.mesh.primitive_torus_add(major_radius=.235, minor_radius=.030, location=(-s * .49, -.02, 1.44), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(br); box((-s * .49, 0, 1.44), (.50, .008, .76), K.thin((1, .92, .78), .0), bevel=0); box((-s * .86, -.035, 1.0), (.12, .015, .30), br, bevel=.004)
            for dx, dz in ((-.19, -.31), (.19, -.31), (-.19, .31), (.19, .31)): box((-s * .49 + dx, 0, 1.44 + dz), (.13, .052, .16), w, bevel=.004)
        h = L.group(leaf, 'leaf'); h.location = (s * .985, Y, 0); leaves.append(h)
    act('chef', [(0, dict(at=(.42, Y + .95, 0), turn=-14, nod=(-6, 0, 6), aR=(-.20, -.42, .98), hR='grip', pR=LEFT, walk=0))] + [(.4 * i, dict(aR=(-.20 + .10 * (i % 2), -.42, .98), body=(3, 4 * (-1) ** i, 0))) for i in range(1, 9)], sh, 'grin', stare=1); G.word('DINING ROOM', (0, Y + .03, 2.42), .13, br, extrude=.006)
    for i, u in enumerate(gang('toby')): x = (-.26, .40, -.62)[i]; walker(sh, u, line(u, x, .75 - .42 * i + (.35 if i == 1 else 0), .56), [(1.7, dict(walk=3)), *([(1.55, dict(aL=(.10, -.46, 1.05), aR=(-.16, -.46, 1.05), hL='flat', hR='flat', pL=OUT, pR=OUT, fL=(0, 0, 1), fR=(0, 0, 1)))] if i == 0 else [])], walk=5)
    halllight(); G.camera((.18, -1.35, 1.44), (-.02, 3.0, 1.18), 32, 2.8, (0, 2.4, 1.2), -1); sh.full = True; sh.tick = lambda t: round(ez((t - 2.0) / .9), 2)
    def ap(u):
        for s, h in zip((-1, 1), leaves): h.rotation_euler.z = s * 58 * u * D
        inn.data.energy = 60 + 150 * u
    sh.apply = ap; return sh
@moment('steamwalk')
def _(b, place):
    """The basement. Everything down here sweats."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.86, 11.2, 0); [setattr(o.data, 'energy', o.data.energy * .35) for o in bpy.data.objects if o.type == 'LIGHT']; light('AREA', (0, 8.6, 1.5), (0, 2.5, .8), 330, (.10, 1, .84), 1.6); box((0, 9.4, 1.3), (1.7, .05, 2.4), K.glow((.10, .95, .80), 2.4), bevel=0); light('AREA', (-.5, -1.0, 2.2), (0, 1.6, 1.1), 20, (1, .72, .46), .4); G.word('SPA', (0, 6.9, 2.38), .34, K.glow((.24, 1, .84), 5), extrude=.01)
    ps, aps = [], []
    for i, (x, y) in enumerate(((-.75, 3.2), (.80, 4.1), (-.55, 5.2), (.45, 2.3), (.10, 6.0))): p_, a_ = puffs((x, y, .10 + .1 * (i % 2)), 5, i + 2, .10); ps += p_; aps.append(a_)
    for i, w in enumerate(gang()): walker(sh, w, line(w, (-.16, .34, -.44, .06)[i], 1.7 + .55 * (3 - i) * .8, .70), [(1.3 + .3 * i, dict(aR=(-.05, -.22, 1.18), hR='flat', pR=IN) if i == 1 else dict(nod=(0, 24 * (-1) ** i, 0)))], walk=5)
    G.camera((.22, -1.05, 1.36), (.0, 4.4, 1.08), 33, 2.8, (0, 2.6, 1.2), 1); sh.movers = ps; sh.tick = lambda t: round(t, 2); sh.apply = lambda t: [a(t) for a in aps]; return sh
# ---------------------------------------------------------------- when you always say yes: they learn to be you
DOUBLE = dict(dee=(-.34, 0), marcus=(.30, .12), rosalind=(-.78, .34), toby=(.76, .42))
def mirror(w, k=1): return dict(dee=dict(aL=(.24, -.04, .62), aR=(-.24, -.04, .62)), marcus=dict(aL=(.09, -.28, .98), aR=(-.08, -.29, .95), pL=IN, pR=IN, hL='claw', hR='claw'), rosalind=dict(aL=(.08, -.24, .84), pL=IN), toby=dict(aL=(.07, -.28, .84), aR=(-.06, -.28, .88), pL=IN, pR=IN))[w]
@moment('doubles')
def _(b, place):
    """They come up the corridor exactly as you did. When you put up a hand, so do they."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 11, 0); T1 = 2.5; light('AREA', (0, 8.6, 2.2), (0, 5, 1), 120, (.42, .50, 1), .8); light('AREA', (-.3, .9, 2.4), (0, 3.0, 1.15), 50, (1, .72, .46), .4); wave = 3.0; up = dict(aR=(-.30, -.14, 1.30), hR='open', pR=OUT, fR=(0, 0, 1.6)); upL = dict(aL=(.30, -.14, 1.30), hL='open', pL=OUT, fL=(0, 0, 1.6))
    for w in GANG[:3]: x, dy = DOUBLE[w]; act(STAFFED[w], [(0, dict(down, turn=0, walk=5, nod=(-3, 0, 0), look=(0, 0, 0), **mirror(w))), (T1, dict(walk=0)), (T1 + .25, dict(quiet='smile', nod=(-3, 0, 6))), *([(wave + .12, upL)] if w == 'marcus' else []), (wave + 1.0, dict(nod=(-3, 0, 13), quiet='grin' if w == 'marcus' else 'smile', w=dict(nod=3)))], sh, 'rest', ride=lambda t, x=x, dy=dy: (x, 2.75 + dy + 4.4 * (1 - min(1, t / T1)), 0), carry=1, stare=1, pant=.6)
    for w, x, y, t in (('marcus', .44, .42, 176), ('dee', -.50, .25, 184)):
        if there(w): act(w, [(0, dict(down, at=(x, y, 0), turn=t, nod=(0, 0, 0), **mirror(w))), *([(wave, up)] if w == 'marcus' else [])], sh, 'rest', trem=.5)
    light('AREA', (.0, -1.3, 2.2), (0, .5, 1.3), 13, (.70, .62, 1), .6); G.camera((.02, -1.05, 1.42), (-.02, 3.0, 1.16), 35, 2.6, (0, 2.8, 1.25), 0); return sh
@moment('doublesgo')
def _(b, place):
    """Off they go, in step, to do whatever you would have done."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 11, 0); light('AREA', (0, 8.6, 2.2), (0, 5, 1), 130, (.42, .50, 1), .8); light('AREA', (-.3, .6, 2.4), (0, 2.6, 1.15), 46, (1, .72, .46), .4); go = .75; f = lambda t: ez((t - .15) / .6)
    for w in GANG[:3]: x, dy = DOUBLE[w]; act(STAFFED[w], [(0, dict(down, turn=0, nod=(-3, 0, 6), look=(0, 0, 0))), (go, dict(walk=5.4, nod=(0, 0, 0))), *([(2.5, dict(nod=(0, 60, 0), look=(26, 0, 0), body=(0, 0, 30), w=dict(nod=5, body=5)))] if w == 'marcus' else [])], sh, 'smile', ride=lambda t, x=x, dy=dy: (x, 2.4 + dy + max(0, t - go) * 1.05, 180 * f(t)), stare=1, pant=.6, seed=4)
    for w, x, y, t in (('dee', -.62, .15, 178), ('rosalind', .66, .05, 186)):
        if there(w): act(w, [(0, dict(down, at=(x, y, 0), turn=t, nod=(0, 0, 0)))], sh, 'rest', still=True)
    light('AREA', (.0, -1.5, 2.2), (0, .3, 1.3), 13, (.70, .62, 1), .6); G.camera((.04, -1.30, 1.42), (.0, 3.4, 1.08), 34, 2.8, (0, 2.6, 1.2), 1.5); return sh
@moment('doubleswave')
def _(b, place):
    """You leave first. They wave. Then they come too."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 11, 0); light('AREA', (0, 8.6, 2.2), (0, 5, 1), 90, (.42, .50, 1), .8); light('AREA', (-.5, -.5, 2.3), (0, 1.6, 1.15), 46, (1, .72, .46), .4); light('AREA', (0, 2.6, 2.5), (0, 4.4, 1.1), 40, (.9, .80, 1), .5)
    for i, w in enumerate(gang('toby')): walker(sh, w, line(w, (-.34, .36, -.02)[i], 2.7 + .4 * i, -.72, 2), [(1.5 + .2 * i, dict(look=(-26, 0, 0), nod=(-2, -12, 0)))], walk=5.4)
    for i, w in enumerate(GANG[:3]): x, dy = DOUBLE[w]; act(STAFFED[w], [(0, dict(down, turn=0, nod=(-3, 0, 5), look=(0, 0, 0), aR=(-.30, -.16, 1.30), hR='open', pR=OUT, fR=(0, 0, 1.6)))] + [(.35 * j, dict(aR=(-.38 if j % 2 else -.22, -.16, 1.28))) for j in range(1, 6)] + [(2.1, dict(aR=down['aR'], hR='relaxed', fR=(0, 0, 0), pR=LEFT)), (2.35, dict(walk=5.4))], sh, 'smile', ride=lambda t, x=x, dy=dy: (x, 4.7 + dy - max(0, t - 2.35) * .72, 0), stare=1, pant=.6)
    G.camera((-.02, -1.25, 1.36), (.02, 3.6, 1.12), 34, 3, (0, 2.0, 1.2), -1); return sh
@moment('portrait', at='gallery')
def _(b, place):
    """In tonight's clothes. It was not here an hour ago."""
    b['set'] = 'gallery'; T = b['len']; sh = Shot(T, place); G.word('OUR DEAREST GUESTS', (0, -.125, .815), .052, K.paint((.05, .03, .01), .5, 0), extrude=.0015); box((0, -.112, .815), (.74, .012, .085), place['gold'], bevel=.004); wt = K.wax((.20, .13, .06)); [L.sculpt(lambda P, h=h: S_.cap(P, (0, 0, 0), (0, 0, -h), .010, .015), wt, (-.03, -.03, -h - .04), (.03, .03, .03), .004, (x, -.115, .83)) for x, h in ((-.60, .16), (.38, .09), (.66, .21))]
    for i, (w, x, y, t) in enumerate((('dee', -.56, .42, 12), ('rosalind', .0, .34, 0), ('marcus', .56, .44, -12))): act(w, [(0, dict(down, at=(x, y, .20), turn=t, nod=(1, 0, 0), look=(14 * (-1) ** i, 2, 0), lid=(26, -26, 4), brow=(4, 4, 0), **({} if w != 'rosalind' else dict(aL=(.04, -.22, .96), pL=IN)))), (2.0, dict(look=(0, -2, 0), lid=(34, -30, 4), w=dict(look=22)))], sh, 'smile', stare=1, pant=.01, gest=0)
    light('AREA', (.6, -1.7, 1.9), (0, .3, 1.4), 26, (1, .82, .60), .5); G.camera((-.30, -3.05, 1.40), (.0, 0, 1.24), 40, 5, (0, .2, 1.3), -1.2); return sh
# ---------------------------------------------------------------- when you always say no: they want to know what they did wrong
@moment('alldoors')
def _(b, place):
    """Every door on the floor, all at once."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 11.4, 0); light('AREA', (-.2, -.4, 2.3), (0, 2.2, 1.1), 46, (1, .72, .46), .4); ys = ((-1, .95), (1, 1.35), (-1, 2.8), (1, 3.05), (-1, 4.85), (1, 5.1), (-1, 6.9), (1, 7.15), (-1, 8.6)); gl = [light('AREA', (s * 1.16, y, 1.3), (0, y, .8), 0, (1, .66, .36), .7, size_y=1.6) for s, y in ys]; pan = [box((s * 1.158, y, 1.0), (.012, .74, 1.96), K.glow((1, .60, .28), 0.), bevel=0) for s, y in ys]
    for i, (s, y) in enumerate(ys):
        if i == 0: continue
        t0 = .55 + .13 * i; guest_at(sh, 19 + i, s * 1.12, y, -82 * s, [(0, dict(gone=True)), (t0, dict(gone=False)), (t0 + .02, dict(at=(s * (.62 - .05 * (i % 3)), y - .15, 0), walk=3.4, w=dict(at=2.4))), (t0 + .9, dict(walk=0, turn=-10 * s, w=dict(turn=5))), (t0 + 1.4, dict(nod=(-8, 0, 8 * s), quiet='sad'))], 'rest')
    act('pruitt', [(0, dict(down, at=(-1.10, 1.9, 0), turn=70, gone=True)), (.5, dict(gone=False)), (.52, dict(at=(-.06, 1.75, 0), walk=4, w=dict(at=2.2))), (1.5, dict(turn=0, walk=0, aL=(.03, -.26, 1.0), aR=(-.03, -.27, .98), pL=RIGHT, pR=LEFT, w=dict(turn=5))), (2.3, dict(nod=(-6, 0, 12), w=dict(nod=3)))], sh, 'sad', stare=1); G.camera((.10, -1.15, 1.46), (.0, 3.4, 1.06), 31, 3, (0, 2.0, 1.2), 1); sh.full = True; ems = [o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'] for o in pan]; sh.tick = lambda t: round(ez((t - .45) / .25), 2)
    def ap(u):
        for l in gl: l.data.energy = 20 * u
        for e in ems: e.default_value = .5 * u
    sh.apply = ap; return sh
def lined(sh, keys=(), q='smile', first=None):
    for i, (s, y) in enumerate(((-1, 1.7), (1, 1.95), (-1, 2.9), (1, 3.2), (-1, 4.2), (1, 4.5), (-1, 5.6), (1, 5.9))): guest_at(sh, 20 + i, s * .66, y, -34 * s, keys(i, s, y) if callable(keys) else keys, q, first)
@moment('clapping')
def _(b, place):
    """Five stars."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 11, 0); light('AREA', (-.2, -.4, 2.3), (0, 2.6, 1.1), 50, (1, .72, .46), .4); light('AREA', (0, 8.6, 2.2), (0, 5, 1), 90, (.42, .50, 1), .8); clap = lambda i, s, y: [(j * .34 + .05 * (i % 3), dict(aL=(.035 if j % 2 else .15, -.36, 1.06), aR=(-.035 if j % 2 else -.15, -.36, 1.04), w=dict(aL=24, aR=24))) for j in range(1, 11)]
    lined(sh, clap, 'grin', dict(aL=(.15, -.36, 1.06), aR=(-.15, -.36, 1.04), pL=RIGHT, pR=LEFT, hL='flat', hR='flat', fL=(0, -.2, 1), fR=(0, -.2, 1))); act('pruitt', [(0, dict(down, at=(0, 3.6, 0), turn=0, aL=(.03, -.26, 1.0), aR=(-.03, -.27, .98), pL=RIGHT, pR=LEFT)), (1.4, dict(nod=(-4, 0, 13), w=dict(nod=3)))], sh, 'grin', stare=1); G.camera((.05, -.95, 1.40), (0, 3.4, 1.10), 33, 3, (0, 2.6, 1.2), -1); return sh
@moment('doorsshut')
def _(b, place):
    """They thank you, and go back in."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 11, 0); light('AREA', (-.2, -.4, 2.3), (0, 2.6, 1.1), 48, (1, .72, .46), .4); light('AREA', (0, 8.6, 2.2), (0, 5, 1), 90, (.42, .50, 1), .8); bow = lambda i, s, y: [(.25 + .06 * i, dict(body=(24, 0, 0), nod=(-10, 0, 0))), (.95 + .06 * i, dict(body=(0, 0, 0), nod=(-2, 0, 0))), (1.45 + .10 * i, dict(turn=74 * s, walk=3.6, w=dict(turn=6, at=2.6), at=(s * 1.02, y, 0))), (2.2 + .10 * i, dict(gone=True))]
    lined(sh, bow, 'smile'); act('pruitt', [(0, dict(down, at=(0, 2.7, 0), turn=0)), (.3, dict(body=(20, 0, 0))), (1.0, dict(body=(0, 0, 0))), (1.4, dict(turn=176, walk=4, w=dict(turn=6))), (1.41, dict(at=(0, 5.2, 0), w=dict(at=1.2)))], sh, 'smile', stare=1); G.camera((.05, -1.05, 1.40), (0, 3.4, 1.05), 32, 3, (0, 2.6, 1.2), 1); return sh
@moment('allhands')
def _(b, place):
    """Everybody helps."""
    T = b['len']; sh = Shot(T, place); n = b['node']; cam = (.02, -.55, 1.34); hall = b['set'] == 'corridor4'; k = .62 if hall else 1.; X = 0 if hall else .12
    if hall: place['trolley'].location = (.92, 11, 0); light('AREA', (0, -1.1, 2.3), (0, .8, 1.2), 34, (1, .74, .48), .5); light('AREA', (0, 5, 2.4), (0, 1.6, 1.2), 60, (.42, .50, 1), .7)
    else: dawnlight(); light('AREA', (.1, -1.2, 2.2), (.2, .9, 1.2), 34, (1, .74, .52), .5)
    lead = dict(refuse=(('mom', -.28, .44), ('dad', .34, .50)), alone=(('pruitt', -.26, .46), ('guest', .30, .50)), comp=(('pruitt', -.26, .46), ('chef', .44, .62)))[n]
    reach = lambda s, q: dict(aL=(.10 + .05 * q, -.50, 1.14 + .04 * s), aR=(-.10 - .05 * q, -.50, 1.10 - .04 * s), pL=FLOOR, pR=FLOOR, hL='open', hR='open', fL=(0, -.9, .2), fR=(0, -.9, .2))
    for i, (w, x, y) in enumerate(lead): act(w, [(0, dict(down, turn=0, walk=2.6, nod=(-3, 0, 7 * (-1) ** i), look=(0, 0, 0), **{**reach(1, 0), 'aL': (.14, -.36, .98), 'aR': (-.14, -.36, .96)})), (2.0, dict(reach(1, i), w=dict(aL=4, aR=4))), (3.0, dict(walk=0, nod=(-1, 0, 13 * (-1) ** i), quiet='smile'))], sh, 'sad' if n != 'refuse' else 'smile', ride=lambda t, x=x, y=y: (X + x, y + 1.7 * (1 - ez(t / 3.6)), face((x, y), cam) * .7), carry=1, stare=1, pant=.7)
    ps = ((-1.25, 2.4, -.72, .62), (1.35, 2.5, .80, .66), (-.55, 3.4, -.52, 1.02), (.60, 3.6, .62, 1.10), (.0, 3.0, .02, 1.0), (-1.1, 4.0, -1.0, 1.15), (1.2, 4.2, 1.1, 1.25), (-.2, 4.6, -.22, 1.45), (.4, 4.9, .34, 1.52)); crowd(sh, [((X + a * k, b_), (X + c * k * 1.05, d)) for a, b_, c, d in ps], 0, 3.7, cam, seed=17); G.camera(cam, (X, 1.4, 1.14), 24, 2.4, (X, .6, 1.2), -2); return ending(sh, T - 1.5, T - .35)
# ---------------------------------------------------------------- the lift that goes down
@moment('sinking')
def _(b, place):
    """Four, three, two, one. It does not stop at one."""
    T = b['len']; sh = Shot(T, place); inlift(place, sh, 'guest'); act('guest', [(0, dict(down, at=(.04, 1.10, 0), turn=0, nod=(-4, 0, 6), look=(0, 0, 0), lid=(40, -34, 0)))], sh, 'smile', stare=1, pant=.7); sh.still = [q for q in sh.still if q[0].who not in GANG]
    for i, w in enumerate(gang()): x, y, t = place['marks'][w]; act(w, [(0, dict(down, at=(x, y, 0), turn=t, nod=(12, 0, 0), look=(0, 10, 0), lid=(54, -48, 6), brow=(14, 20, 0), **mirror(w))), (1.9, dict(at=(x, y, .07), aL=(.34, -.16, 1.0), aR=(-.34, -.16, 1.0), hL='open', hR='open', w=dict(at=16), quiet='E')), (2.12, dict(at=(x, y, 0))), (2.7, dict(nod=(4, 0, 4), look=(0, 0, 0)))], sh, 'grit', trem=1.4, pant=6, seed=i + 1)
    ms = [K.glow((1, .50, .16 + i * .002), .01) for i in range(7)]; box((0, .47, 2.02), (1.5, .04, .20), K.paint((.04, .03, .02), .4), bevel=.01); box((0, .49, 2.02), (1.56, .04, .26), K.brass(.4, (.50, .36, .16)), bevel=.01); [G.word(c, (-.60 + i * .20, .44, 2.02), .15, m, extrude=.004) for i, (c, m) in enumerate(zip('4321B', ms))]; [G.word('–', (.40 + i * .20, .44, 2.02), .15, m, extrude=.004) for i, m in enumerate(ms[5:])]; es = [m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'] for m in ms]; ls = [o for o in bpy.data.objects if o.type == 'LIGHT']; e = [o.data.energy for o in ls]; G.camera((.05, -1.72, 1.40), (.0, .9, 1.40), 29, 3, (0, .6, 1.4), 1); sh.full = True; at = (.15, .55, .95, 1.35, 1.75, 2.35, 3.1); sh.tick = lambda t: (sum(t > a for a in at), .16 if 1.88 < t < 2.06 or 2.5 < t < 2.6 else .45 if 2.2 < t < 2.3 else 1.)
    def ap(x): [setattr(q, 'default_value', 9 if i == x[0] - 1 else .12) for i, q in enumerate(es)]; lights_on(ls, e, x[1])
    sh.apply = ap; return sh
@moment('flooding')
def _(b, place):
    """It comes up past their shoes, and nobody who works here minds."""
    T = b['len']; sh = Shot(T, place); inlift(place, sh, 'guest'); sh.still = [q for q in sh.still if q[0].who not in GANG]; act('guest', [(0, dict(down, at=(.04, 1.10, 0), turn=0, nod=(-4, 0, 6), look=(0, 0, 0), lid=(40, -34, 0))), (2.4, dict(nod=(-2, 0, 13), quiet='grin', w=dict(nod=2.5)))], sh, 'smile', stare=1, pant=.7)
    for i, w in enumerate(gang()): x, y, t = place['marks'][w]; act(w, [(0, dict(down, at=(x, y, 0), turn=t, nod=(-16, 0, 0), look=(0, -14, 0), lid=(54, -48, 6), brow=(14, 20, 0))), (1.3 + .2 * i, dict(aL=(.30, -.18, 1.22), aR=(-.30, -.18, 1.22), hL='open', hR='open', nod=(4, 0, 0), look=(0, 2, 0), quiet='E')), (2.8, dict(aL=(.24, -.12, 1.50), aR=(-.24, -.12, 1.50), nod=(16, 0, 0), quiet='scream' if w in ('marcus', 'toby') else 'O'))], sh, 'grit', trem=1.6, pant=7, seed=i + 1)
    wt = box((0, .20, -1.0), (2.36, 3.7, 2.0), L.water((.015, .13, .13), .05, 3.2, .6), bevel=0); hatc = K.cloth('brown_leather', (.55, .30, .16), .4, .5, .45, 0, .6); cs = L.case((0, 0, 0), 20, sz=(.40, .16, .28)); g = random.Random(3); G.camera((.05, -1.60, 1.42), (.0, .9, 1.10), 31, 3, (0, .6, 1.2), -1.5); light('AREA', (0, .2, 2.1), (0, .4, .5), 16, (.20, 1, .86), .8)
    def more(t): lv = 1.16 * ez((t + .2) / (T - .3)); wt.location.z = -1.0 + lv; cs.location = (-.52 + .10 * S(t * .9), -.02 + .05 * S(t * 1.7), lv + .10 + .015 * S(t * 3)); cs.rotation_euler = (.25 + .08 * S(t * 2), .10 * S(t * 1.6), .5 + .3 * t); [setattr(f.inputs['X'], 'default_value', t * .12) for f in L.FLOW]
    return ending(sh, T - 1.4, T - .35, more)
def liftstaff(place, sh, turn=0, still=True, lead=True):
    for w, x, y in (('deex', -.02, 1.62), ('marcusx', .56, 1.92), ('rosalindx', -.58, 1.96), ('tobyx', .14, 2.36)):
        if w == 'deex' and not lead: continue
        act(w, [(0, dict(down, at=(x, y, 0), turn=turn, nod=(-3, 0, 6 if x > 0 else -6), look=(0, 0, 0), aL=(.06, -.28, .86), aR=(-.06, -.28, .84), pL=IN, pR=IN))], sh, 'smile', still=still, stare=1, pant=.5)
    guests(place, [(-.86, 2.55, turn), (.80, 2.62, turn), (-.30, 2.74, turn)], sh=sh, seed=8, quiet='smile')
def daylight(): light('AREA', (-2.8, -2.6, 3.0), (0, .6, 1.0), 110, (1, .84, .64), 1.2); light('AREA', (2.8, -2.0, 2.4), (.4, .8, 1.0), 40, (.70, .82, 1), 1.0)
@moment('liftmonday')
def _(b, place):
    """Monday. It comes when it is called, and it has been somewhere wet."""
    T = b['len']; sh = Shot(T, place); daylight(); liftstaff(place, sh); give(actor('visitor'), 'briefcase', 1, (0, 0, -.02), plumb=True); act('visitor', [(0, dict(down, turn=0, walk=5, aR=(-.26, -.02, .60), hR='grip')), (1.35, dict(walk=0, nod=(10, 0, 0), look=(0, 6, 0))), (2.9, dict(nod=(-14, 0, 0), look=(0, -12, 0), body=(-3, 0, 0), brow=(12, 12, 0)))], sh, 'rest', ride=lambda t: (-2.6 + 1.95 * ez(t / 1.4), -.30, 90 + 84 * ez((t - 1.0) / .5)), show=('briefcase',))
    pd = L.sculpt(lambda P: S_.ell(P, (0, 0, 0), (.95, .75, .02)) + S_.lumps(P, .05, 3, 2) * np.clip(1 - np.abs(P[..., 2]) * 20, 0, 1) * .4, L.water((.03, .16, .15), .03, 3, .3), (-1.2, -1.0, -.03), (1.2, 1.0, .04), .025, (0, .75, .010)); G.camera((.55, -3.05, 1.42), (-.06, 1.6, 1.08), 31, 3, (0, 1.4, 1.2), -1.2); n = place['needle']; sh.full = True; sh.tick = lambda t: (round(ez((t - 2.1) / 1.2), 2), round(min(1, t / 2.0), 2), round(ez((t - 2.2) / 2.0), 2))
    def ap(x): doors(place, x[0]); n.rotation_euler.y = (84 - 84 * x[1]) * D; pd.scale = (max(.01, x[2]), max(.01, x[2]), 1); pd.location.y = 1.25 - .55 * x[2]
    sh.apply = ap; return sh
@moment('liftdee')
def _(b, place):
    doors(place, 1); sh = Shot(length(b), place); daylight(); liftstaff(place, sh, lead=False); say(b, 'deex', place, (-.02, 1.62, 0), sh, 'front', first=dict(aL=(.06, -.28, .86), aR=(-.06, -.28, .84), pL=IN, pR=IN), extra=[(LEAD + cut(b)[2], dict(quiet='smile', nod=(-1, 0, 12)))]); G.camera((-.22, -.20, 1.36), (.0, 1.7, 1.18), 42, 2, (0, 1.5, 1.3), -1); light('AREA', (-.7, .4, 1.9), (0, 1.7, 1.3), 13, (1, .88, .66), .3); light('AREA', (.8, .7, .8), (0, 1.7, 1.2), 7, (.24, .95, .84), .3); return sh
@moment('liftin')
def _(b, place):
    """He gets in. Everybody else faces the wall."""
    T = b['len']; sh = Shot(T, place); daylight(); liftstaff(place, sh, lead=False); [(pf.S['turn'][0].__setitem__(0, 180.), pf.S['turn'][2].__setitem__(0, 180.), setattr(pf, 'cur', None), setattr(pf, 'step', -1)) for p, pf in sh.still]; act('deex', [(0, dict(down, at=(-.02 + .52, 1.55, 0), turn=-6, nod=(-3, 0, 6), look=(0, 0, 0))), (1.9, dict(turn=176, w=dict(turn=3.2)))], sh, 'smile', stare=1); give(actor('visitor'), 'briefcase', 1, (0, 0, -.02), plumb=True); act('visitor', [(0, dict(down, turn=0, walk=4.4, aR=(-.26, -.02, .60), hR='grip')), (1.1, dict(walk=0)), (2.2, dict(nod=(0, 44, 0), look=(20, 0, 0), brow=(12, 16, 0), lid=(50, -44, 6))), (2.75, dict(nod=(0, -30, 0), look=(-18, 0, 0))), (3.15, dict(nod=(2, 0, 0), look=(0, 0, 0), quiet='E'))], sh, 'rest', ride=lambda t: (-.10, .05 + 1.42 * ez(t / 1.2), 180 - 180 * ez((t - 1.15) / .6)), show=('briefcase',), trem=.3)
    G.camera((.0, -2.55, 1.50), (.0, 1.6, 1.42), 33, 3, (0, 1.5, 1.3), 0); n = place['needle']; doors(place, 1); return ending(sh, T - .85, T - .2, lambda t: (doors(place, 1 - ez((t - 2.5) / 1.0)), setattr(n.rotation_euler, 'y', (0 + 118 * ez((t - 3.4) / 1.0)) * D)))
# ---------------------------------------------------------------- Monday, at the desk
ROWS = [(-1.05, 2.4, 62), (-1.0, 3.4, 74), (-.95, 4.4, 84), (1.55, 2.3, -62), (1.55, 3.3, -74), (1.5, 4.3, -84)]
def attend(sh, spots, keys, q='smile', staff={2: 'marcusx', 3: 'rosalindx'}):
    for i, (x, y, t) in enumerate(spots): w = staff.get(i) or cast_guest(20 + i); act(w, [(0, dict(at=(x, y, 0), turn=t, nod=(-2, 0, 0), look=(0, 0, 0), aL=(.06, -.28, .84), aR=(-.06, -.28, .86), pL=IN, pR=IN)), *keys(i, x, y, t)], sh, q, stare=1, pant=.6, seed=i + 1)
@moment('complaints')
def _(b, place):
    """They have put up a sign."""
    T = b['len']; sh = Shot(T, place); sunbeam(); give(actor('visitor'), 'briefcase', 1, (0, 0, -.02), plumb=True); act('visitor', [(0, dict(down, at=(.25, 5.9, 0), turn=0, walk=5, w=dict(at=1.15), aR=(-.26, -.02, .60), hR='grip', nod=(0, 22, 0), look=(12, 0, 0))), (.05, dict(at=(.25, 2.7, 0))), (1.8, dict(nod=(0, -26, 0), look=(-14, 0, 0))), (3.1, dict(walk=0, nod=(0, 0, 0)))], sh, 'rest', show=('briefcase',)); atdesk(place, 'deex', [(.7, dict(nod=(0, 34, 4), look=(14, 0, 0), w=dict(nod=2)))], 'smile', sh=sh, stare=1, pant=.6); attend(sh, ROWS, lambda i, x, y, t: [(.6 + .3 * (i % 3), dict(turn=t * .55, nod=(-2, 0, 7 * (-1) ** i), w=dict(turn=1.6)))])
    w = L.wood((.34, .20, .12)); [box((1.30 + s * .30, 1.10, .55), (.05, .05, 1.1), w) for s in (-1, 1)]; box((1.30, 1.08, 1.10), (.86, .05, .52), K.paint((.06, .20, .15), .4), (-6, 0, 0), .012); cr = K.paint((.90, .82, .60), .5, 0); [G.word(s_, (1.30, 1.045, z), q, cr, 0, extrude=.002, tilt=84) for s_, z, q in (('TELL US', 1.22, .12), ('WHAT WE DID WRONG', 1.08, .068), ('We never sleep until it is right.', .97, .040))]
    G.camera((.30, -1.95, 1.62), (-.02, 3.2, 1.02), 29, 3.4, (.2, 2.6, 1.1), 0); light('AREA', (-.6, -1.4, 2.6), (0, 2.6, 1), 50, (1, .80, .58), .8); return sh
@moment('hearit')
def _(b, place):
    """One word, and every head in the room."""
    T = b['len']; sh = Shot(T, place); sunbeam(); cam = (.15, -.35, 1.36); h = 1.0; sp = [('deex', -.42, 1.35), ('marcusx', .40, 1.45), ('rosalindx', -.98, 1.75), ('pruitt', 1.02, 1.80), (cast_guest(20), .02, 2.15), (cast_guest(23), -.62, 2.55), (cast_guest(26), .70, 2.60), (cast_guest(22), .10, 3.1)]
    for i, (w, x, y) in enumerate(sp): t = (-1) ** i * (62 + 7 * (i % 3)); act(w, [(0, dict(down, at=(x, y, 0), turn=t, nod=(-10, 0, 0), look=(0, -8, 0))), (h, dict(turn=t * .35 + face((x, y), cam) * .6, nod=(-1, -t * .22, 0), look=(-t * .06, 0, 0), lid=(48, -38, 0), w=dict(turn=16, nod=20))), (h + .9, dict(quiet='grin', nod=(-1, -t * .22, 7 * (-1) ** i), w=dict(nod=4)))], sh, 'rest', stare=1, pant=.6, seed=2)
    G.camera(cam, (.05, 2.0, 1.20), 31, 2.6, (0, 1.4, 1.3), -1); light('AREA', (-1.2, -1.2, 2.3), (0, 1.6, 1.2), 44, (1, .80, .58), .6); light('AREA', (1.6, -.8, 1.4), (.2, 1.6, 1.2), 14, (.50, .62, 1), .5); return sh
@moment('glasses')
def _(b, place):
    """They have thought about it, and they know what would help."""
    T = b['len']; sh = Shot(T, place); sunbeam(1000); cam = (.10, -.62, 1.38); sp = [('deex', -.12, .72, 1.7), ('marcusx', .56, .86, 1.9), ('rosalindx', -.76, .90, 1.9), (cast_guest(20), .26, 1.30, 2.1), (cast_guest(23), -.44, 1.36, 2.2), (cast_guest(26), 1.10, 1.32, 2.0), (cast_guest(22), -1.16, 1.42, 2.0)]
    for i, (w, x, y, d) in enumerate(sp): p = actor(w); give(p, 'tumbler', 1, (0, -.012, .0), plumb=True); act(w, [(0, dict(down, turn=0, walk=2.8, nod=(-3, 0, 5 * (-1) ** i), look=(0, 0, 0), aR=(-.13, -.33, .98), pR=LEFT, hR='grip')), (1.6 + .25 * i, dict(aR=(-.04, -.50, 1.10), eR=(-.5, .1, .8), quiet='smile', w=dict(aR=5))), (2.9, dict(walk=0, nod=(-1, 0, 12 * (-1) ** i), quiet='grin' if i % 2 else 'smile', w=dict(nod=3)))], sh, 'smile', ride=lambda t, x=x, y=y, d=d: (x, y + d * (1 - ez(t / 3.0)), face((x, y), cam) * .85), carry=1, stare=1, pant=.6, show=('tumbler',), seed=i + 1)
    G.camera(cam, (.02, 1.4, 1.14), 27, 2.6, (0, .55, 1.15), 1.5); light('AREA', (-.9, -1.2, 2.2), (0, .9, 1.2), 34, (1, .80, .58), .6); light('AREA', (.6, -.9, .8), (0, .6, 1.1), 7, (.6, .95, 1), .3); return ending(sh, T - 1.3, T - .3)
# ---------------------------------------------------------------- Monday, in the laundry
STEM = .52
def hanger(at, tag=None):
    """Wire and wood. Its hook is at the origin."""
    def mk(): w = L.wood((.56, .36, .20)); br = K.brass(.15, (.72, .70, .66)); tube([[(0, 0, -.10 - STEM), (0, 0, -.03), (.022, 0, .0), (.0, 0, .024), (-.022, 0, .005)]], .005, br); tube([[(-.19, 0, -.20 - STEM), (-.10, 0, -.135 - STEM), (0, 0, -.10 - STEM), (.10, 0, -.135 - STEM), (.19, 0, -.20 - STEM)]], .013, w)
    e = L.group(mk, 'hanger'); e.location = at
    if tag:
        t = [box((0, -.02, -.32 - STEM), (.24, .006, .13), K.paint((.92, .88, .76), .7, 0), bevel=.002), tube([[(0, 0, -.11 - STEM), (0, -.015, -.26 - STEM)]], .002, K.wool((.8, .7, .5)))]; ws = [G.word(s, (0, -.0245, -.30 - STEM - i * .045), .034, K.paint((.10, .03, .03), .6, 0), extrude=.0004) for i, s in enumerate(tag)]
        for o in t + ws: o.parent = e
    return e
def railed(place, sh, y=1.55, flat=.30):
    """Four of them, boiled, pressed and hung up."""
    rl = K.brass(.3, (.62, .62, .62)); z = 2.36; cyl((0, y, z), .018, 3.4, rl, (0, 90, 0)); [cyl((s * 1.68, y, z / 2), .018, z, rl) for s in (-1, 1)]; hs = []
    for i, (w, x) in enumerate((('deex', -1.10), ('marcusx', -.42), ('rosalindx', .24), ('tobyx', .88))): T_ = U.CAST[w]['tall']; dz = z - STEM - .20 - 1.07 * T_; hs.append((hanger((x, y + .10, z + .0)), x)); p, pf = act(w, [(0, dict(down, at=(x, y, dz), turn=0, nod=(-9, 0, 8 * (-1) ** i), look=(0, 0, 0), lid=(40, -34, 0), aL=(.20, .0, .58), aR=(-.20, .0, .58), roll=0))] + [(.55 * j, dict(roll=2.4 * (-1) ** (i + j), w=dict(roll=2.6))) for j in range(1, 10)], sh, 'grin' if i % 2 else 'smile', stare=1, pant=.01, gest=0); p.root.scale = (1.04, flat, 1.0)
    return hs, y, z
@moment('rack')
def _(b, place):
    T = b['len']; sh = Shot(T, place); place['cart'].location = (2.6, 3.6, 0); railed(place, sh); G.camera((-1.35, -1.35, 1.40), (.12, 1.8, 1.42), 26, 3.4, (0, 1.5, 1.2), 1); cam = bpy.context.scene.camera; c0 = V(cam.location); light('AREA', (-1.2, -.8, 2.4), (0, 1.5, 1.1), 56, (1, .80, .56), .6); light('AREA', (2.0, .0, 1.4), (.3, 1.5, 1.1), 22, (.36, .95, .72), .6); act('presser', [(0, dict(at=place['marks']['presser'][:2] + (0,), turn=0, nod=(-14, 0, 0), look=(0, -12, 0), aL=(.20, -.42, .97), pL=FLOOR, hL='flat', aR=(-.06, -.40, 1.06), hR='grip', pR=LEFT))] + [(.4 * i, dict(aR=(-.06 - .16 * (i % 2), -.40, 1.06))) for i in range(1, 12)], sh, 'smile'); sh.full = True; sh.tick = lambda t: round(ez(t / T), 3); sh.apply = lambda u: (setattr(cam, 'location', c0 + V((2.1 * u, .10 * u, 0))), G.look(cam, (-.10 + .30 * u, 1.8, 1.42))); return sh
@moment('hanger')
def _(b, place):
    """There is one left over."""
    T = b['len']; sh = Shot(T, place); place['cart'].location = (2.6, 3.6, 0); hs, y, z = railed(place, sh, 1.75); sh.cast = [q for q in sh.cast if q[0].who in ('rosalindx', 'tobyx')]; [q[0].show(False) for q in list(AC.items()) if False]
    for w in ('deex', 'marcusx'): [setattr(o, 'hide_render', True) for o in actor(w).root.children_recursive]
    [setattr(o, 'hide_render', True) for h, x in hs[:2] for o in h.children_recursive]; h = hanger((-.42, y - .02, z), ('RESERVED', 'Health Dept.')); act('presser', [(0, dict(down, at=(-1.55, 1.20, 0), turn=60, walk=4, w=dict(at=1.8))), (.05, dict(at=(-.86, 1.22, 0))), (1.4, dict(walk=0, turn=24, w=dict(turn=5), aL=(.40, -.30, 1.50), hL='open', pL=OUT, eL=(.6, .1, 1.0))), (2.1, dict(aL=(.42, -.32, 1.46), hL='grip', nod=(-2, 0, 0), look=(0, 0, 0))), (2.7, dict(turn=8, nod=(-3, 0, 12), quiet='smile', w=dict(nod=3)))], sh, 'rest', stare=1); G.camera((-.40, -.72, 1.46), (-.30, 1.8, 1.52), 30, 2.6, (-.45, 1.6, 1.5), -1); light('AREA', (-1.4, -.4, 2.3), (-.4, 1.6, 1.4), 40, (1, .80, .56), .5); light('AREA', (1.2, .1, 1.3), (-.2, 1.6, 1.4), 14, (.36, .95, .72), .5)
    return ending(sh, T - 1.3, T - .3, lambda t: setattr(h.rotation_euler, 'y', .20 * S(t * 3.4) * max(.15, 1 - t / 3.2)))
# ---------------------------------------------------------------- Monday, one o'clock
def feast(place, sh, spoon=True):
    for i, (w, x, y, t) in enumerate((('marcusx', -1.0, 2.14, 4), ('rosalindx', .92, 2.14, -6), ('deex', -.05, 2.14, 0), ('tobyx', -1.62, 2.22, 20))):
        give(actor(w), 'spoon', 1, (0, -.01, .02), (10, 0, 0), plumb=True); act(w, [(0, dict(SIT, at=(x, y, 0), turn=t, hR='grip', pR=LEFT, aR=(-.10, -.40, .84), nod=(-10, 0, 0), look=(0, -14, 0)))] + ([(q, d) for j in range(3) for q, d in ((.35 + j * 1.1, dict(aR=(-.05, -.27, 1.02), nod=(-3, 0, 0), look=(0, 0, 0), quiet='O')), (.82 + j * 1.1, dict(aR=(-.10, -.40, .84), nod=(-10, 0, 0), look=(0, -14, 0), quiet='smile')))] if spoon else []) + ([(3.6, dict(nod=(-1, 0, 8), look=(0, 0, 0), quiet='smile'))] if spoon else []), sh, 'smile', show=('spoon',), gest=0, seed=5, stare=1, pant=.6)
@moment('fullhouse')
def _(b, place):
    """Everybody came. Everybody stayed."""
    T = b['len']; sh = Shot(T, place); dinelight(); feast(place, sh); act('chef', [(0, dict(at=(1.72, 2.36, 0), turn=-30, nod=(0, -10, 0), look=(-10, 0, 0), aL=(.24, -.3, 1.0), aR=(-.38, -.24, 1.04), pL=UP, pR=UP, hL='open', hR='open')), (1.6, dict(aL=(.03, -.26, 1.0), aR=(-.03, -.27, .98), pL=RIGHT, pR=LEFT, nod=(-2, -14, 8)))], sh, 'grin', stare=1); guests(place, [(-2.0, 3.1, 10), (-1.1, 3.4, 4), (-.2, 3.5, 0), (.7, 3.45, -4)], sh=sh, seed=6, quiet='smile'); G.camera((-.55, -1.72, 1.66), (.02, 2.2, 1.02), 27, 3.4, (0, 2, 1.1), 1.2); return sh
@moment('onechair')
def _(b, place):
    """There is always room for one more."""
    T = b['len']; sh = Shot(T, place); dinelight(); feast(place, sh, False); sh.cast = [(p, P.Perf(p, [(0, dict(SIT, at=pf.keys[0][1]['at'], turn=pf.keys[0][1]['turn'], hR='grip', pR=LEFT, aR=(-.10, -.40, .84), nod=(-2, 0, 0), look=(0, 0, 0))), (1.7 + .12 * i, dict(nod=(-3, 0, 12 * (-1) ** i), quiet='grin', w=dict(nod=3)))], quiet='smile', stare=1, pant=.6, gest=0, show=('spoon',))) for i, (p, pf) in enumerate(sh.cast)]; ch = L.chair((.30, .10, 0), 172); act('chef', [(0, dict(at=(1.02, .32, 0), turn=-52, body=(8, 0, 0), nod=(-4, 0, 0), look=(-6, 0, 0), aL=(.12, -.44, 1.0), aR=(-.20, -.46, 1.02), pL=FLOOR, pR=FLOOR, hL='grip', hR='grip')), (.7, dict(at=(1.10, .02, 0), walk=3, w=dict(at=2.4))), (1.7, dict(walk=0, body=(4, 0, 0), aL=(.34, -.34, 1.02), hL='open', pL=UP, turn=-38, nod=(-2, 0, 9), quiet='grin'))], sh, 'smile', stare=1); G.camera((-.10, -1.68, 1.44), (.16, 1.8, .98), 30, 3, (.1, 1.3, 1.0), -1); return ending(sh, T - 1.3, T - .3, lambda t: setattr(ch, 'location', (.30 + .04 * ez((t - .7) / .9), .42 - .42 * ez((t - .7) / .9), 0)))
# ---------------------------------------------------------------- Monday, bedtime
def abed(place, sh, keys=lambda i: ()):
    """All of them, tucked in tight."""
    bx, by, _z = place['bed']; q = K.cloth('knitted_fleece', (.86, .46, .12), .20, .5, .8, .3, .5); xs = [-.56, -.19, .19, .56]; f = lambda P_: S_.smin(S_.box(P_, (0, 0, -.02), (.72, .72, .08), .06), S_.smin(S_.smin(S_.ell(P_, (xs[0], 0, .05), (.17, .66, .14)), S_.ell(P_, (xs[1], 0, .05), (.17, .66, .15)), .05), S_.smin(S_.ell(P_, (xs[2], 0, .05), (.17, .66, .14)), S_.ell(P_, (xs[3], 0, .05), (.17, .66, .15)), .05), .05), .08) + S_.lumps(P_, .010, 13, 3); L.sculpt(f, q, (-.82, -.84, -.14), (.82, .84, .28), .013, (bx, by - .38, .70)); box((bx, by + .34, .725), (1.50, .16, .05), L.linen(), bevel=.02)
    for i, (w, x) in enumerate(zip(('dee', 'marcus', 'rosalind', 'toby'), xs)): act(w, [(0, dict(down, at=(bx + x, by - .80, .57), tip=-90, aL=(.10, .06, .66), aR=(-.10, .06, .66), hL='flat', hR='flat', turn=0, nod=(-34, 0, 0), look=(0, -8, 0), lid=(60, -54, 4), brow=(18, 22, 0))), *keys(i)], sh, 'grit', trem=.8, pant=4, seed=i + 1)
    return bx, by
@moment('tuckedin')
def _(b, place):
    """Bedtime, in 408. It has been bedtime since Friday."""
    T = b['len']; sh = Shot(T, place); bedlight(); bx, by = abed(place, sh, lambda i: [(1.0 + .5 * i, dict(look=(24 if i % 2 else -24, -6, 0))), (2.6 + .3 * i, dict(look=(0, -10, 0), nod=(-34, 0, 5 * (-1) ** i)))]); place['marks']['mom'] = (1.86, 2.30, -58); tableau(place, sh, ('kid', 'mom')); act('mom', [(0, dict(at=(1.72, 1.72, 0), turn=-64, body=(20, 0, 0), nod=(-8, 0, 6), look=(0, -8, 0), aL=(.12, -.46, .84), aR=(-.12, -.46, .82), pL=FLOOR, pR=FLOOR, hL='flat', hR='flat'))] + [(.45 * i, dict(aL=(.12, -.46, .84 - .05 * (i % 2)), aR=(-.12, -.46, .79 + .05 * (i % 2)))) for i in range(1, 7)] + [(3.2, dict(CLASP, body=(2, 0, 0), nod=(-4, 0, 13), w=dict(nod=3)))], sh, 'smile', stare=1, pant=.6); act('kid', [(0, dict(down, at=(-.18, 1.05, 0), turn=140, nod=(4, 0, 0))), (3.0, dict(turn=30, nod=(4, 0, 8), w=dict(turn=2.6)))], sh, 'smile', stare=1); G.camera((-.62, -1.20, 1.86), (.62, 2.5, .74), 30, 3.2, (bx, by, .8), -1); return sh
@moment('lampout')
def _(b, place):
    """The last thing on is their eyes."""
    T = b['len']; sh = Shot(T, place); bedlight(); bx, by = abed(place, sh, lambda i: [(2.2, dict(look=(-14 if i > 1 else 14, -8, 0), lid=(62, -56, 4))), (3.2, dict(look=(0, -10, 0)))]); act('mom', [(0, dict(down, at=(1.72, 2.52, 0), turn=150, aR=(-.10, -.44, .98), hR='point', pR=FLOOR, nod=(-10, 0, 0))), (1.5, dict(turn=-20, aR=down['aR'], hR='relaxed', nod=(-3, 0, 12), look=(0, 0, 0), w=dict(turn=3)))], sh, 'smile', stare=1, pant=.6); act('dad', [(0, dict(DADSIT, at=(place['marks']['dad'][0], place['marks']['dad'][1], 0), turn=40, nod=(-4, 0, 8), look=(0, 0, 0)))], sh, 'smile', still=True, stare=1); G.camera((bx - .32, by - 2.05, 2.02), (bx - .02, by + .42, .74), 33, 3, (bx, by + .3, .8), 1); warm = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.color[0] > .95]; e = [o.data.energy for o in warm]; gl = place['moon'].data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; g0 = gl.default_value
    def more(t): k = 1. if t < 1.05 else .08; lights_on(warm, e, k); gl.default_value = g0 * k * k
    sw = blackout(); sh.full = True; T1 = T - 1.4; sh.tick = lambda t: (t < 1.05, round(1 - ez((t - T1) / 1.05), 2))
    def ap(x): sw(x[1]); k = 1. if x[0] else .07; [setattr(o.data, 'energy', o.data.energy * k) for o in warm]; gl.default_value = g0 * k * k * x[1]
    sh.apply = ap; return sh
# ---------------------------------------------------------------- the front step, from inside: the way the night began, the other way round
def morning_glass(): box((.25, 9.6, 1.6), (9, .05, 6.4), L.W_.dawn('X', -.6, 3.4, (1.5, .5), .75, .62, 4.4, R=.6), bevel=0); light('AREA', (1.4, 8.7, 2.2), (.1, 6.4, 1.2), 150, (1, .56, .34), 1.4); light('AREA', (-.5, 5.6, 2.3), (-.1, 6.7, 1.4), 34, (.62, .74, 1), .4)
def onstep(sh, who, rise=None):
    for w, x, t in who: act(w, [(0, dict(HAL, at=(x, 6.68, .0), turn=0, nod=(2, 0, 0), look=(0, 0, 0), **({} if w != 'rosalind' else dict(aL=(.10, -.30, 1.0), pL=IN)))), *[(.45 * i, dict(aL=(.24, -.38 + .10 * (i % 2), 1.24), aR=(-.24, -.38 + .10 * ((i + 1) % 2), 1.20))) for i in range(1, 9)]], sh, 'E' if w != 'rosalind' else 'rest', trem=1.6, pant=8, stare=1)
@moment('shutout')
def _(b, place):
    """He holds the door for them. Then he shuts it, and turns out the lights."""
    T = b['len']; sh = Shot(T, place); morning_glass(); onstep(sh, [(w, x, 0) for w, x in (('dee', -.18), ('marcus', .42), ('rosalind', .88)) if there(w)]); act('halloranx', [(0, dict(down, at=(.02, 5.55, 0), turn=180, aL=(.26, -.40, 1.0), hL='grip', pL=OUT)), (.9, dict(aL=down['aL'], hL='relaxed')), (1.3, dict(turn=60, walk=3, w=dict(turn=5, at=1.6), at=(-.55, 5.2, 0), nod=(-3, 0, 4))), (2.4, dict(turn=8, walk=0, nod=(-2, 0, 10), quiet='smile', w=dict(turn=5)))], sh, 'rest', stare=1); G.camera((.75, 1.55, 1.52), (.08, 6.0, 1.24), 36, 2.8, (0, 6.0, 1.3), -1.5); d = place['dim']; sh.full = True; warm = light('AREA', (-.8, 3.4, 2.6), (0, 6.0, 1.2), 60, WARM, .7); sh.tick = lambda t: 1. if t < 1.9 else .3 if t < 2.05 else .9 if t < 2.15 else 0.; sh.apply = lambda k: (setattr(warm.data, 'energy', 60 * k), d(.03 + .5 * k)); return sh
@moment('glassout')
def _(b, place):
    sh = Shot(length(b), place); morning_glass(); light('AREA', (-.75, 5.6, 1.7), (-.42, 6.7, 1.35), 46, (.70, .80, 1), .3); light('AREA', (.3, 5.5, 1.2), (-.42, 6.7, 1.3), 14, (1, .70, .44), .3); m = (-.42, 6.64, 0, .13); hits = (.12, .40, .70, 2.0, 2.3); say(b, 'dee', place, m, sh, 'front', first=dict(HAL, look=(0, 0, 0)), hit=(lambda f: lambda t, i: f(t, i) * .9)(hammer(hits)), extra=[(0, HAL), (LEAD + cut(b)[2] * .62, dict(nod=(2, 46, 0), look=(24, 0, 0), body=(0, 0, 10)))]); G.camera((-.62, 4.45, 1.46), (-.38, 6.3, 1.40), 46, 2.0, (-.42, 6.4, 1.4), 2); return sh
@moment('outthere')
def _(b, place):
    """What she is looking at."""
    T = b['len']; sh = Shot(T, place); morning_glass(); [act(w, [(0, dict(HAL, at=(x, 6.66, 0), turn=t, nod=(2, 0, 0), look=(0, 0, 0))), (1.0, dict(turn=t + 150, aL=(.26, -.2, .9), aR=(-.26, -.2, .9), nod=(0, 0, 0), w=dict(turn=6)))], sh, 'E', trem=1.4, pant=8) for w, x, t in (('dee', -.30, 0), ('marcus', .50, 0)) if there(w)]
    for i, (n, x) in enumerate(((20, -.55), (23, .10), (26, .74), (28, -.95), (21, 1.15))): guest_at(sh, n, x, 9.0, 0, [(.02, dict(at=(x * .92, 7.35 + .12 * (i % 2), 0), walk=3.4, w=dict(at=.85))), (3.0, dict(walk=0, nod=(-3, 0, 12 * (-1) ** i), quiet='grin', aL=(.12, -.44, 1.05), aR=(-.12, -.44, 1.05), hL='open', hR='open', pL=UP, pR=UP))], 'smile')
    G.camera((.30, 4.05, 1.44), (.10, 6.8, 1.28), 38, 2.8, (0, 7.0, 1.3), 1); return sh
@moment('takenout')
def _(b, place):
    T = b['len']; sh = Shot(T, place); morning_glass(); light('AREA', (-.10, 5.7, 1.9), (-.18, 6.7, 1.3), 12, (.60, .74, 1), .3); g = 1.35; act('dee', [(0, dict(HAL, at=(-.18, 6.64, 0), turn=0, nod=(2, 30, 0), look=(20, 0, 0))), (.6, dict(nod=(2, -24, 0), look=(-18, 0, 0))), *SNATCH(g)], sh, 'E', trem=2, pant=8, stare=1); there('marcus') and act('marcus', [(0, dict(HAL, at=(.56, 6.66, 0), turn=0, nod=(2, 0, 0), look=(0, 0, 0))), *SNATCH(g + .55)], sh, 'E', trem=2, pant=8, stare=1)
    for n, x in ((20, -.42), (23, .22), (26, .86)): guest_at(sh, n, x, 7.35, 0, [(g + .2, dict(at=(x, 8.4, 0), walk=4, w=dict(at=1.6)))], 'grin', dict(aL=(.12, -.44, 1.10), aR=(-.12, -.44, 1.10), hL='claw', hR='claw', pL=FLOOR, pR=FLOOR)); 
    pr = G.splat((.05, 6.10, 1.30), .11, 5, (.8, 1.9), (90, 0, 0), 6); G.camera((-.40, 4.25, 1.42), (.04, 6.4, 1.26), 42, 2.2, (0, 6.5, 1.3), -1.5); return sh
@moment('cardmat')
def _(b, place):
    """What is left on the mat."""
    T = b['len']; sh = Shot(T, place); morning_glass(); X, Y = .10, 5.55; mt = K.wool((.34, .24, .14), 1.4); box((X, Y, .030), (1.15, .56, .026), K.cloth('rough_linen', (.36, .26, .15), .18, .9, grey=.7), bevel=.01); G.word('WELCOME', (X, Y, .046), .20, K.paint((.06, .04, .03), .8, 0), 0, extrude=.001, tilt=0); g = random.Random(4); pc = K.paint((.92, .88, .78), .4)
    for i in range(9): x, y, a = X + g.uniform(-.62, .62), Y + g.uniform(-.55, .18), g.uniform(0, 360); box((x, y, .052 + i * .0012), (.066, .096, .002), pc, (0, 0, a), .0008); box((x, y, .0535 + i * .0012), (.026, .026, .002), K.paint((.60, .03, .04) if i % 2 else (.03, .03, .03), .5, 0), (0, 0, a + 45), 0)
    G.splat((X + .30, Y - .30, .02), .09, 3, (1.2, .8), drops=6); act('halloranx', [(0, dict(down, at=(1.10, 5.05, 0), turn=-72, walk=3, w=dict(at=1.5))), (.05, dict(at=(.80, 5.42, 0))), (1.5, dict(walk=0, sink=.30, feet=(.06, .08), body=(34, 0, 0), aR=(-.18, -.46, .44), hR='open', pR=FLOOR, nod=(-16, 0, 0), look=(0, -12, 0), w=dict(sink=5, body=5))), (2.6, dict(sink=0, body=(0, 0, 0), aR=(-.12, -.32, 1.0), hR='claw', pR=IN, nod=(-10, 0, 8), quiet='smile'))], sh, 'rest', stare=1); G.camera((-.02, 3.72, 1.02), (.26, 5.6, .42), 31, 2.8, (.1, 5.3, .1), -1.5); light('AREA', (-.9, 4.2, 1.7), (.1, 5.4, .2), 44, (.55, .70, 1), .5); return ending(sh, T - 1.3, T - .3)
# ---------------------------------------------------------------- the first of May: the whole staff
def company(sh, z=0, y=0, tags=True, still=False, sm='smile', keys=lambda i: (), but=()):
    row = [('rosalindx', -.98, 1.00), ('deex', -.33, .92), ('marcusx', .33, .96), ('tobyx', .96, 1.02), ('chef', -1.38, 1.62), ('pruitt', -.62, 1.52), ('dennis', .05, 1.56), ('presser', .70, 1.54), ('halloranx', 1.36, 1.64)]
    for i, (w, x, yy) in enumerate(row):
        if w not in but: act(w, [(0, dict(down, at=(x, y + yy, z), turn=-x * 7, nod=(-1, 0, 4 * (-1) ** i), look=(0, 0, 0), aL=(.06, -.28, .84), aR=(-.06, -.28, .86), pL=IN, pR=IN)), *keys(i)], sh, sm, still=still, stare=1, pant=.5, seed=3)
@moment('staffphoto')
def _(b, place):
    """Big smiles."""
    T = b['len']; sh = Shot(T, place); dawnlight(); light('AREA', (-1.2, -1.8, 2.4), (0, 1.2, 1.1), 60, (1, .84, .62), .7); company(sh, keys=lambda i: [(1.5 + .12 * i, dict(quiet='smile', nod=(-1, 0, 6 * (-1) ** i), w=dict(nod=4))), (3.15, dict(quiet='grin', nod=(1, 0, 9 * (-1) ** i), lid=(56, -46, 0), w=dict(nod=14)))], sm='rest'); guests(place, [(-1.75, 2.3, 10), (-1.0, 2.35, 6), (-.30, 2.4, 0), (.40, 2.4, 0), (1.1, 2.35, -6), (1.80, 2.3, -10)], sh=sh, seed=5, quiet='smile'); G.camera((.0, -1.95, 1.36), (0, 1.4, 1.10), 28, 5, (0, 1.2, 1.2), 0); fl = light('AREA', (.45, -1.85, 1.75), (0, 1.3, 1.15), 0, (.95, .98, 1), .12); sh.full = True; sh.tick = lambda t: 1. if 3.40 < t < 3.52 else .35 if 3.52 <= t < 3.68 else 0; sh.apply = lambda k: setattr(fl.data, 'energy', 620 * k); return sh
@moment('photoframe', at='gallery')
def _(b, place):
    """Staff of the year. All of them smile, and one of them is still looking for the way out."""
    b['set'] = 'gallery'; T = b['len']; sh = Shot(T, place); G.word('STAFF OF THE YEAR', (0, -.125, .815), .054, K.paint((.05, .03, .01), .5, 0), extrude=.0015); box((0, -.112, .815), (.74, .012, .085), place['gold'], bevel=.004); company(sh, .20, -.62, still=True, sm='grin', but=('halloranx', 'chef', 'deex')); act('deex', [(0, dict(down, at=(-.33, .30, .20), turn=2, nod=(-1, 0, 4), look=(0, 0, 0), aL=(.06, -.28, .84), aR=(-.06, -.28, .86), pL=IN, pR=IN)), (2.0, dict(look=(-26, 0, 0), w=dict(look=16))), (2.7, dict(look=(26, 0, 0))), (3.4, dict(look=(0, 0, 0), lid=(56, -48, 14), brow=(12, 24, 0), w=dict(brow=8)))], sh, 'grin', stare=1, pant=.01, gest=0)
    G.camera((.0, -2.95, 1.36), (.0, 0, 1.28), 38, 5, (0, .3, 1.3), 0); cam = bpy.context.scene.camera; c0 = V(cam.location); return ending(sh, T - 1.1, T - .25, lambda t: (setattr(cam, 'location', c0 + V((-.30 * ez(t / 4.4), 1.25 * ez(t / 4.4), .02))), G.look(cam, (-.30 * ez(t / 4.4), 0, 1.28))))
# ---------------------------------------------------------------- back where they started
@moment('arrive', at='forecourt')
def _(b, place):
    """The road only goes one way."""
    b['set'] = 'forecourt'; T = b['len']; sh = Shot(T, place); v = place['van']; G.camera((-2.05, -10.2, 1.18), (.45, 1.2, 1.72), 33, 9, (0, -4, 1)); hl = light('SPOT', (-.1, -5.8, .35), (0, 0, .2), 60, (1, .84, .55), .05, 40, .6); sh.full = True; y0 = -8.3; sh.tick = lambda t: round(t, 2); y = lambda t: y0 + 6.2 * ez(t / (T + .6))
    def ap(t): v.location = (-.1, y(t), -.10 + .006 * (int(t * 6) % 2)); hl.location = (-.1, y(t) + .5, .35); G.look(hl, (-.1, y(t) + 4, 0)); flow(place, t * .10)
    sh.apply = ap; return sh
@moment('garydoor', at='vanout')
def _(b, place):
    """Somebody has the door open before the wheels have stopped."""
    b['set'] = 'vanout'; place['marks']['gary'] = m = (-1.42, .20, 26); sh = Shot(length(b), place); act('dee', [(0, dict(VSIT, at=(-.42, .78, 0), turn=-30, nod=(0, -24, 0), look=(-16, 0, 0), brow=(14, 24, 0), lid=(58, -52, 12)))], sh, 'E', still=True); act('rosalindx', [(0, dict(VSIT, at=(.42, .78, 0), turn=-4, nod=(-2, -14, 6), look=(-10, 0, 0), aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip'))], sh, 'smile', still=True, stare=1); say(b, 'gary', place, m, sh, 'front', gest='keys', extra=[(LEAD + cut(b)[2], dict(quiet='grin', nod=(-2, 0, 11)))]); G.camera((-1.70, -1.62, 1.40), (-1.02, .6, 1.20), 38, 2.6, (-1.35, .1, 1.3), 1.5); light('AREA', (-2.5, -1.2, 2.0), (-1.4, .2, 1.3), 34, (1, .72, .46), .4); light('AREA', (-.2, -1.9, 1.4), (-1.1, .4, 1.2), 16, (.46, .58, 1), .5); return sh
@moment('arrivecu', at='van')
def _(b, place): b['set'] = 'van'; m = (.42, .78, -4); sh = shot(b, place, 'rosalindx', m, (-.62, -1.36, .24), (.0, -.09), 46, h=1.10, side=1, k=.9, first=dict(VSIT, aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip'), extra=[(LEAD + cut(b)[2], dict(quiet='smile', nod=(0, 0, 9)))]); return sh
@moment('hotelshut', at='forecourt')
def _(b, place):
    """One window after another. Then the sign."""
    b['set'] = 'forecourt'; T = b['len']; sh = Shot(T, place); v = place['van']; v.location = (-.55, 1.42, .06); v.rotation_euler.z = 1.3; G.camera((-1.05, -6.6, 1.10), (.02, 2.2, 2.35), 34, 9, (0, 2, 2)); wm = [m for m in bpy.data.materials if m.name.startswith('glow') and m.node_tree and abs(m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value - 1.7) < .01]; es = [m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'] for m in wm]; wins = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.materials and o.data.materials[0] in wm]; g = random.Random(2); g.shuffle(wins); red = K.glow((1, .16, .12), 7); w1 = G.word('NO VACANCIES', (0, 2.18, 3.62), .24, red, extrude=.02); sw = blackout(); inp = red.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; N = len(wins); sh.full = True; sh.tick = lambda t: (int(N * ez((t - .4) / 2.4)), 1 if 3.0 < t < 3.08 or t > 3.25 else 0, round(1 - ez((t - T + 1.2) / 1.0), 2), round(t, 1))
    def ap(x): sw(x[2]); [setattr(o, 'hide_render', i < x[0]) for i, o in enumerate(wins)]; inp.default_value = 7 * x[1] * x[2]; flow(place, x[3] * .10)
    sh.apply = ap; return sh
# ---------------------------------------------------------------- somebody has already gone home as you
def causeway(x): box((x, 15.6, -.66), (2.2, 11.5, .10), K.paint((.10, .085, .08), .85, 0), bevel=.02); [box((x + s * 1.05, 10.6 + i * 1.3, -.42), (.07, .07, .50), L.wood((.24, .15, .10))) for s in (-1, 1) for i in range(8)]
@moment('theyleave')
def _(b, place):
    """Your coat, your case, your van."""
    T = b['len']; sh = Shot(T, place); dawnlight(); causeway(.45); L.minivan((.45, 11.4, -.58), 2.0, 180, 1) 
    for i, w in enumerate(('deex', 'marcusx', 'rosalindx')): give(actor(w), 'case', 1, (0, 0, -.02), plumb=True); x, y0 = ((.02, 3.9), (.58, 3.4), (-.16, 2.9))[i]; act(w, [(0, dict(down, turn=180, walk=5.2, aR=(-.26, -.02, .62), hR='grip')), *([(2.7, dict(walk=0)), (2.8, dict(body=(0, 0, 34), nod=(2, 56, 4), look=(24, 0, 0), aL=(.32, -.10, 1.36), hL='open', pL=IN, fL=(0, 0, 1.6), w=dict(body=5, nod=5), quiet='smile')), (3.2, dict(aL=(.40, -.10, 1.34))), (3.5, dict(aL=(.28, -.10, 1.36))), (3.8, dict(aL=(.40, -.10, 1.34)))] if i == 0 else [])], sh, 'smile', ride=lambda t, x=x, y0=y0, i=i: (x, y0 + .92 * (min(t, 2.7) if i == 0 else t), 0), show=('case',), carry=1, stare=1)
    for w, x, y, t in (('dee', -.62, 1.10, 178), ('marcus', .92, 1.25, 186)): there(w) and act(w, [(0, dict(down, at=(x, y, 0), turn=t, nod=(0, 0, 0), **mirror(w)))], sh, 'rest', still=True)
    G.camera((.30, -1.15, 1.50), (.22, 5.0, 1.10), 34, 3.4, (.2, 4.5, 1.2), .5); return sh
def stagelights(): light('SPOT', (-1.9, -1.6, 2.5), (.1, 1.9, 1.0), 420, (1, .80, .56), .10, 46, .5); light('SPOT', (1.9, -1.6, 2.5), (.1, 1.9, 1.0), 260, (.80, .86, 1), .10, 46, .5)
@moment('homecopy', at='home')
def _(b, place):
    """It is all here. It has all been carried up two floors."""
    b['set'] = 'home'; T = b['len']; sh = Shot(T, place); stagelights(); act('dee', [(0, dict(down, at=(1.30, 2.55, 0), turn=24, walk=3.6, w=dict(at=1.1), nod=(0, -20, 0), look=(-12, 0, 0))), (.05, dict(at=(.62, 1.05, 0))), (1.7, dict(walk=0, nod=(2, 40, 0), look=(20, 4, 0), w=dict(nod=4))), (2.8, dict(nod=(-6, -34, 0), look=(-20, -4, 0), aR=(-.30, -.36, .94), hR='open', pR=FLOOR))], sh, 'rest'); tg = K.paint((.94, .90, .76), .7, 0); ik = K.paint((.30, .04, .04), .6, 0)
    for s, x, y, z, a in (('TABLE', -.22, .955, .66, 0), ('CLOCK', -1.62, 3.12, 1.78, 0), ('WINDOW', -.45, 3.02, 2.40, 0)): box((x, y, z), (.30, .008, .12), tg, (0, 5, 0), .002); G.word(s, (x, y - .008, z), .060, ik, 0, extrude=.0006)
    cyl((-1.62, 3.15, 2.02), .17, .05, L.wood((.40, .24, .14)), (90, 0, 0)); cyl((-1.62, 3.115, 2.02), .145, .02, K.paint((.92, .88, .76), .4), (90, 0, 0)); [box((-1.62 + .03 * S(a), 3.10, 2.02 + .03 * C(a)), (.010, .006, l), K.paint((.02, .02, .02), .5), (0, a / D, 0), 0) for a, l in ((0.5, .10), (2.6, .07))]; G.camera((-.70, -1.95, 1.58), (.10, 2.4, 1.10), 26, 4, (.3, 1.6, 1.1), 1); return sh
def stagebound(b, place):
    """In the copy of her own kitchen. Nothing outside the window moves."""
    n = b['id']; m = dict(sh_mine=(.72, 1.02, 10), sh_paint=(-.10, 2.50, -72), sh_home=(.10, 2.02, 0))[n]; stagelights(); f = dict(SIT) if n == 'sh_home' else {}; med = b['shot'] == 'med'; h = 1.09 if n == 'sh_home' else None; first = f
    if n == 'sh_paint': first = dict(aR=(-.44, -.12, 1.36), hR='flat', pR=RIGHT, fR=(0, 0, 1.4), eR=(-.6, .1, 1.0), nod=(0, 24, 0))
    sh = shot(b, place, 'dee', m, (-.24, -2.1 if med else -1.60, .02), (.02, -.28 if med else -.13), 40 if med else 48, h=h, side=1, k=1., first=first, look='front', extra=[(LEAD, dict(nod=(0, 34, 0), look=(18, 0, 0))), (LEAD + cut(b)[2] * .4, dict(nod=(0, -32, 0), look=(-18, 0, 0))), (LEAD + cut(b)[2] * .8, dict(nod=(-4, 4, 0), look=(0, 0, 0)))] if n == 'sh_mine' else [(LEAD + cut(b)[2], dict(quiet='smile', nod=(-2, 0, 9)))] if n == 'sh_home' else ()); return sh
for _i in ('sh_mine', 'sh_paint', 'sh_home'): SPECIAL[_i] = stagebound; PLACE[_i] = 'home'
@moment('sh_ad', at='home')
def _(b, place): b['set'] = 'home'; sh = SPECIAL['wireless'](dict(b, node='radio'), place); nd = place['needle']; x0 = nd.location.x; sh.movers = [nd]; sh.tick = lambda t: round(.004 * S(t * 5), 3); sh.apply = lambda v: setattr(nd.location, 'x', x0 + v); return sh
@moment('audience', at='home')
def _(b, place):
    """And there is the fourth wall. It is full."""
    b['set'] = 'home'; T = b['len']; sh = Shot(T, place); stagelights(); vr = L.velvet((.42, .02, .05)); [L.curtain(s * 2.30 - .75 + s * .32, s * 2.30 + .75 + s * .32, -2.25, 3.3, vr, 8) for s in (-1, 1)]; L.curtain(-3.4, 3.4, -2.32, 3.35, vr, 22, 2.42); box((0, -4.6, -.30), (9, 5.2, .1), K.cloth('herringbone_parquet', (.50, .30, .20), 1.2, .4, .3, 0), bevel=0); box((0, -2.10, -.14), (9, .10, .30), L.wood((.40, .24, .15)), bevel=.01); [ball((-1.9 + i * .54, -2.18, .045), .045, K.glow((1, .78, .42), 9)) for i in range(8)]
    act('dee', [(0, dict(SIT, at=(.10, 2.02, 0), turn=0, nod=(-8, 0, 0), look=(0, -8, 0))), (2.4, dict(nod=(2, 0, 0), look=(0, 0, 0), lid=(54, -46, 6), brow=(14, 18, 0), w=dict(nod=6))), (4.0, dict(quiet='smile', nod=(1, 0, 8), aR=(-.26, -.20, 1.24), hR='open', pR=OUT, fR=(0, 0, 1.6), brow=(6, 12, 0)))], sh, 'rest'); seat = [(-1.30, -3.15), (-.44, -3.05), (.50, -3.08), (1.36, -3.18), (-.88, -4.05), (.04, -4.0), (.96, -4.05)]
    for i, (x, y) in enumerate(seat): w = cast_guest(20 + i); L.chair((x, y - .02, -.25), 180 - x * 4); act(w, [(0, dict(SIT, at=(x, y, -.25), turn=180 - x * 5, nod=(0, 0, 5 * (-1) ** i), aL=(.15, -.36, 1.06), aR=(-.15, -.36, 1.04), pL=RIGHT, pR=LEFT, hL='flat', hR='flat', fL=(0, -.2, 1), fR=(0, -.2, 1)))] + [(2.0 + j * .33 + .05 * (i % 3), dict(aL=(.035 if j % 2 else .16, -.36, 1.10), aR=(-.035 if j % 2 else -.16, -.36, 1.08), w=dict(aL=24, aR=24))) for j in range(1, 12)], sh, 'smile', stare=1, pant=.6, seed=i + 1)
    G.camera((.35, -.60, 1.45), (.10, 2.4, 1.05), 30, 4, (.1, 2.0, 1.1), 0); cam = bpy.context.scene.camera; a, z = V((.35, -.60, 1.45)), V((.30, -6.05, 1.62)); light('AREA', (0, -6.2, 3.0), (0, -3.4, .9), 70, (.40, .50, 1), 1.4); light('AREA', (0, -4.6, .5), (0, -2.2, 2.4), 60, (1, .62, .36), 2.4); return ending(sh, T - 1.2, T - .25, lambda t: (lambda u: (setattr(cam, 'location', a.lerp(z, u)), G.look(cam, (.10, 2.4, 1.05 + .10 * u)), setattr(cam.data.dof, 'focus_distance', 2.7 + 5.4 * u)))(ez((t - .4) / 3.6)))
# ---------------------------------------------------------------- Christmas Eve, at both ends of the line
def tinsel(place): # what they have done with the desk
    g = random.Random(2); [ball((-1.70, 1.75 + i * .16, 1.085 + .02 * (i % 2)), .020, K.glow(((1, .30, .16), (1, .74, .30), (.30, .90, .50), (.40, .60, 1))[i % 4], 9)) for i in range(16)]; st = [[(-1.70, 1.70 + i * .055, 1.075), (-1.68 + g.uniform(-.05, .05), 1.72 + i * .055, 1.10 + g.uniform(-.03, .05)), (-1.70, 1.75 + i * .055, 1.075)] for i in range(46)]; U.locks('garland', st, .012, K.wool((.05, .22, .10), 1.4), None, .5)
def onphone(p, red=False): give(p, 'phone'); return dict(aR=(-.185, -.10, 1.20), hR='grip', pR=LEFT, fR=(.1, .1, 1.4), eR=(-.6, -.05, .85))
def evening(): [setattr(o.data, 'energy', o.data.energy * .10) for o in bpy.data.objects if o.type == 'LIGHT' and o.location.y > 6]; light('AREA', (-.6, 1.2, 2.6), (-2.6, 3.0, 1.2), 26, (1, .70, .42), .6); light('AREA', (1.8, 6.8, 2.4), (-1.0, 3.4, 1.0), 120, (.34, .48, 1), 1.2)
@moment('deskphone')
def _(b, place):
    sh = Shot(length(b), place); evening(); tinsel(place); m = (-2.74, 3.02, 90, .15); p = actor('dee'); f = onphone(p); say(b, 'dee', place, m, sh, 'front', gest='none', first=dict(f, aL=(.12, -.32, 1.0), hL='open', pL=FLOOR), show=('phone',), extra=[(LEAD + .1, dict(aL=(.10, -.30, 1.0), hL='relaxed'))]); G.camera((-.98, 2.62, 1.52), (-2.70, 3.02, 1.38), 44, 2.2, (-2.6, 3.02, 1.42), 1); keylight('lobbydawn', m, 1.44, 1, .8); return sh
@moment('homering', at='home')
def _(b, place):
    """A light on, snow at the window, a tree. And somebody comes to answer it."""
    b['set'] = 'home'; T = b['len']; sh = Shot(T, place); dress_home(place, 'xmas'); tableglow(); ph, _o = goods('redphone'); ph.location = (.62, 2.80, .985); ph.rotation_euler = (0, math.pi / 2, .2); box((.62, 2.86, .945), (.20, .16, .05), K.paint((.46, .02, .02), .15, 1), bevel=.02); act('deehx', [(0, dict(down, at=(-1.35, 1.55, 0), turn=-52, nod=(-2, 0, 0))), (1.3, dict(nod=(0, 44, 0), look=(20, 0, 0), w=dict(nod=7))), (1.9, dict(turn=112, walk=4.4, w=dict(turn=5))), (1.95, dict(at=(-.05, 2.10, 0), w=dict(at=1.5)))], sh, 'smile', stare=1, pant=.7); G.camera((.95, -1.70, 1.55), (-.12, 2.6, 1.10), 27, 4, (-.2, 2.2, 1.1), -1); rings = lambda t: any(0 <= t - a < .55 for a in (.2, 1.5, 2.8)); snowing(sh, place, lambda t: setattr(ph, 'location', (.62 + (.006 * S(t * 60) if rings(t) else 0), 2.80, .985 + (.006 if rings(t) and int(t * 12) % 2 else 0)))); sh.movers = sh.movers + [ph]; return sh
@moment('homephone', at='home')
def _(b, place):
    b['set'] = 'home'; sh = Shot(length(b), place); dress_home(place, 'xmas'); m = (.18, 2.20, 8); p = actor('deehx'); f = onphone(p); say(b, 'deehx', place, m, sh, 'front', gest='none', first=dict(f, aL=(.10, -.26, .92), pL=IN), show=('phone',), quiet='smile', extra=[(LEAD + .1, dict(aL=(.10, -.26, .92), hL='relaxed')), (LEAD + cut(b)[2], dict(quiet='smile', nod=(-1, 0, 12)))]); h = 1.29; G.camera((-.14, .62, h + .02), (.20, 2.2, h - .12), 46, 2.2, (m[0], m[1] - .15, h), 1); keylight('home', m, h, 1, 1.); return snowing(sh, place)
@moment('lastdesk')
def _(b, place):
    """The line goes dead, a bell goes, and she does what she has always done."""
    T = b['len']; sh = Shot(T, place); evening(); tinsel(place); p = actor('dee'); f = onphone(p); act('dee', [(0, dict(down, at=(-2.74, 3.02, .15), turn=90, nod=(-6, 0, 4), look=(0, -6, 0), brow=(12, 26, 0), lid=(34, -36, 14), **{k: v for k, v in f.items() if k not in down}) | f), (1.2, dict(aR=(-.17, -.36, 1.02), nod=(-14, 0, 6), look=(0, -12, 0), w=dict(aR=4, nod=3))), (1.9, dict(hide='phone', aR=(-.20, -.34, .93), pR=FLOOR, hR='flat', fR=(0, -.8, .4), aL=(.20, -.34, .93), pL=FLOOR, hL='flat', fL=(0, -.8, .4))), (3.0, dict(nod=(0, 0, 0), look=(0, 0, 0), w=dict(nod=7))), (3.7, dict(quiet='smile', brow=(8, 10, 0), lid=(34, -30, 4), nod=(1, 0, 5), w=dict(brow=4)))], sh, 'sad', show=('phone',), trem=.4); guests(place, [(-.55, 3.25, -88), (-.50, 1.85, -108), (.15, 3.10, -90), (.20, 1.70, -110), (.85, 2.95, -92), (1.05, 1.45, -112), (1.6, 3.0, -94)], sh=sh, cases=.7, seed=9)
    G.camera((-1.22, 2.70, 1.52), (-2.72, 3.02, 1.36), 40, 2.4, (-2.6, 3.02, 1.42), 0); cam = bpy.context.scene.camera; a, z = V((-1.22, 2.70, 1.52)), V((2.35, 1.85, 1.86)); light('AREA', (-1.5, 2.2, 2.0), (-2.7, 3.0, 1.4), 9, (1, .74, .48), .3); return ending(sh, T - 1.2, T - .25, lambda t: (lambda u: (setattr(cam, 'location', a.lerp(z, u)), G.look(cam, (-2.72 + .55 * u, 3.02, 1.36 - .10 * u)), setattr(cam.data.dof, 'focus_distance', 1.5 + 3.7 * u)))(ez((t - 2.6) / 2.6)))
# ---------------------------------------------------------------- a year later: one door that opens, and one place nobody can go back to
@moment('warmdoor', at='home')
def _(b, place):
    """Somebody at the door on Christmas Eve, and this time it is all right."""
    b['set'] = 'home'; T = b['len']; sh = Shot(T, place); dress_home(place, 'xmas'); tableglow(); hg = place['hinge']; wr = place['wreath']; hl = place['hall']; hl.location = (.9, 3.75, 2.2); G.look(hl, (1.5, 3.4, 1.2)); knock = (.30, .62, .94); pr = actor('rosalind'); give(pr, 'cards', 0, (0, -.01, .02), plumb=True)
    act('dee', [(0, dict(down, at=(.16, 2.12, 0), turn=30, nod=(-4, 0, 0))), (.45, dict(turn=112, nod=(2, 16, 0), look=(10, 0, 0), brow=(12, 16, 0), w=dict(turn=6))), (2.5, dict(quiet='smile', brow=(10, 18, 0), nod=(1, 6, 0))), (3.6, dict(aR=(-.12, -.40, .92), hR='open', pR=UP, w=dict(aR=4))), (5.0, dict(nod=(-4, 4, 9), w=dict(nod=3)))], sh, 'rest'); act('rosalind', [(0, dict(down, turn=-20, walk=0, aL=(.10, -.28, 1.0), hL='grip', pL=RIGHT)), (2.15, dict(walk=5)), (3.35, dict(walk=0, quiet='grin')), (3.7, dict(aR=(-.10, -.42, .97), hR='open', pR=FLOOR, w=dict(aR=4))), (4.6, dict(nod=(1, 0, -9), quiet='smile', w=dict(nod=3)))], sh, 'smile', ride=lambda t: (1.50 - .66 * ez((t - 2.1) / 1.3), 3.55 - 1.22 * ez((t - 2.1) / 1.3), -20 - 50 * ez((t - 2.6) / .8)), show=('cards',))
    for w, x in (('toby', 1.24), ('marcus', 1.80)):
        if there(w): act(w, [(0, dict(down, at=(x, 4.15, 0), turn=-14)), (2.6, dict(aL=(.30, -.12, 1.34), hL='open', pL=OUT, fL=(0, 0, 1.6), quiet='grin'))], sh, 'smile')
    G.camera((.20, -.85, 1.42), (.72, 2.75, 1.10), 35, 3.2, (.6, 2.3, 1.2), 0); light('AREA', (.1, .9, 2.1), (.6, 2.3, 1.1), 20, (1, .74, .48), .5); at0 = [V(o.location) for o in wr]; sh.full = True
    def more(t):
        k = any(0 <= t - x < .17 for x in knock); u = ez((t - 1.45) / .8); hg.rotation_euler.z = (1.3 * k + 78 * u) * D; hl.data.energy = 60 * u
        for o, a in zip(wr, at0): o.location = a + V((0, -.02 * k, 0)); o.hide_render = u > .02
    return snowing(sh, place, more)
@moment('ashes', at='forecourt')
def _(b, place):
    """What is left of it, a year on. Page two goes back where it came from."""
    b['set'] = 'forecourt'; T = b['len']; sh = Shot(T, place); [setattr(o, 'hide_render', True) for o in place['van'].children_recursive]; soot = K.cloth('worn_plaster_wall', (.030, .027, .028), 1.4, .6, .9, 0)
    for o in list(bpy.data.objects):
        if o.type == 'FONT' or (o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('glow') and o.location.y < 10): o.hide_render = True
        elif o.type == 'MESH' and 1.2 < (o.matrix_world @ V(o.bound_box[0])).y < 9 and (o.matrix_world @ V(o.bound_box[6])).z > .5: o.data.materials.clear(); o.data.materials.append(soot)
    for o in bpy.data.objects:
        if o.type == 'LIGHT': o.data.energy *= .42; o.data.color = (.62, .70, 1) if o.location.x < 5 else (1, .62, .46)
    g = random.Random(6); wl = K.wool((.92, .94, 1), 1.6); fl = [ball((g.uniform(-3.4, 3.2), g.uniform(-9.2, -3), 0), g.uniform(.010, .020), wl) for _ in range(90)]; z0 = [g.uniform(0, 4) for _ in fl]; p = actor('deeh'); give(p, 'page', 0, (.0, -.02, .02)); X, Y, Z = .52, -8.05, -.42; act('deeh', [(0, dict(down, at=(X, Y, Z), turn=170, aL=(.12, -.34, 1.0), hL='grip', pL=RIGHT, nod=(-12, 0, 0), look=(0, -10, 0))), (1.7, dict(nod=(3, 0, 0), look=(0, 2, 0), aL=(.34, -.36, 1.12), w=dict(nod=3, aL=3))), (2.9, dict(hide='page', hL='open')), (3.6, dict(aL=(.24, -.04, .62), hL='relaxed', nod=(-4, 0, 7), w=dict(aL=3)))], sh, 'sad', show=('page',)); pg = L.group(lambda: box((0, 0, 0), (.19, .003, .25), K.paint((.86, .82, .70), .8, 0), bevel=.001), 'pg'); a, z = V((X - .34, Y + .34, Z + 1.12)), V((-1.9, -4.6, -.36))
    light('AREA', (-1.2, -9.6, 1.9), (X, Y, .8), 26, (.60, .70, 1), .6); light('AREA', (2.0, -6.8, 1.6), (X, Y, .9), 40, (1, .66, .46), .5); G.camera((-.72, -10.6, .98), (.10, 0, 1.55), 33, 5, (X, Y, .9), 0)
    def more(t):
        u = max(0, min(1, (t - 2.9) / 2.4)); pg.location = a.lerp(z, u) + V((.25 * S(u * 9), 0, .55 * S(u * 3.14))); pg.rotation_euler = (u * 7, .8 * S(u * 11), u * 3); [setattr(o, 'hide_render', t < 2.9) for o in pg.children_recursive]; flow(place, t * .06)
        for i, o in enumerate(fl): o.location.z = 3.6 - (z0[i] + t * .42) % 4; o.location.x += .010 * S(t * 2 + i)
    return ending(sh, T - 1.4, T - .3, more)
# ---------------------------------------------------------------- who is in the room, for the new scenes
for _n in ('plan', 'manage', 'second', 'walk', 'fond', 'lend', 'keep', 'fetchq', 'fuss', 'perfect', 'form', 'alone', 'turn', 'todine', 'tospa', 'yours', 'who'): HERO[_n] = list(GANG)
for _b in BEATS.values():
    if _b['node'] == 'latemon' and 'say' in _b: SPECIAL[_b['id']] = fam
# ---------------------------------------------------------------- three more questions
@moment('ask_fond')
def _(b, place):
    """Three of them, holding their heads the way you do, waiting to be told."""
    sh = Shot(ALEN, place); place['trolley'].location = (.92, 11, 0); light('AREA', (0, 8.6, 2.2), (0, 5, 1), 120, (.42, .50, 1), .8); light('AREA', (-.3, .7, 2.3), (0, 2.6, 1.15), 40, (1, .72, .46), .4)
    for i, w in enumerate(GANG[:3]): x, dy = DOUBLE[w]; act(STAFFED[w], [(0, dict(down, at=(x, 2.35 + dy, 0), turn=-x * 12, nod=(-3, 0, 6), look=(0, 0, 0), **mirror(w))), (1.4, dict(nod=(-2, 0, 13), w=dict(nod=3))), (2.4, dict(nod=(-3, 0, 6), w=dict(nod=3)))], sh, 'smile', stare=1, pant=.6, seed=2)
    G.camera((.05, .10, 1.36), (-.02, 2.6, 1.14), 34, 2.4, (0, 2.3, 1.25), -1); return sh
@moment('ask_fuss')
def _(b, place):
    sh = Shot(ALEN, place); place['trolley'].location = (.92, 11, 0); light('AREA', (-.2, .3, 2.3), (0, 2.6, 1.1), 44, (1, .72, .46), .4); light('AREA', (0, 8.6, 2.2), (0, 5, 1), 90, (.42, .50, 1), .8); lined(sh, lambda i, s, y: [(1.0 + .15 * i, dict(nod=(-9, 0, 9 * s), w=dict(nod=2.5)))], 'sad'); act('pruitt', [(0, dict(CLASP, at=(.04, 2.0, 0), turn=0, nod=(-7, 0, 7), look=(0, 4, 0), brow=(12, 26, 0))), (1.3, dict(nod=(-4, 0, -7), w=dict(nod=3)))], sh, 'sad', stare=1); G.camera((-.22, .10, 1.36), (.04, 2.6, 1.12), 34, 2.4, (0, 2.0, 1.25), 1); return sh
@moment('ask_yours')
def _(b, place):
    sh = Shot(ALEN, place); dawnlight(); causeway(1.5); L.minivan((1.5, 13.0, -.58), 2.0, 200, 1); act('dee', [(0, dict(down, at=(-.34, 1.45, 0), turn=12, nod=(0, -10, 0), look=(-8, 0, 0), aL=(.05, -.25, .98), pL=IN, brow=(12, 24, 0))), (1.1, dict(nod=(-14, 0, 0), look=(0, -12, 0), aL=(.12, -.34, 1.06), aR=(-.10, -.34, 1.04), pL=UP, pR=UP, hL='open', hR='open')), (2.2, dict(nod=(-2, 10, 0), look=(8, 0, 0)))], sh, 'rest', trem=.6); act('pruitt', [(0, dict(CLASP, at=(.52, 2.0, 0), turn=-16, nod=(-4, 0, 9), look=(-6, 0, 0)))], sh, 'smile', still=True, stare=1, pant=.6); G.camera((.0, -.70, 1.40), (.10, 1.9, 1.14), 34, 2.6, (-.2, 1.5, 1.3), -1); keylight('lobbydawn', (-.34, 1.45, 12), 1.3, -1, 1.1); return sh
ASKS.update({'ask_fond': dict(set='corridor4'), 'ask_fuss': dict(set='corridor4'), 'ask_yours': dict(set='lobbydawn')})
