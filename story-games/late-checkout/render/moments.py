# The moments: everything that is not somebody simply saying a line. Read into direct.py, so it speaks the same language.
SPECIAL, PLACE, ASKS = {}, dict(hallman='corridor4', tied='corridor4'), {}
def moment(*names, at=None):
    def f(fn):
        for n in names:
            SPECIAL[n] = fn
            if at: PLACE[n] = at
        return fn
    return f
ez = lambda u: (lambda q: q * q * (3 - 2 * q))(max(0, min(1, u)))
def say(b, who, place, m, sh, look=None, t0=LEAD, mood=None, gest=None, **kw): p, pf = perform(who, place, m, mood or b['mood'], gest or b['gest'], look or b['look'], b, t0, **kw); sh.cast.append((p, pf)); return p, pf
def act(who, keys, sh, quiet='rest', still=False, **kw): p = actor(who); pf = P.Perf(p, keys, quiet=quiet, **kw); (sh.still if still else sh.cast).append((p, pf)); return p, pf
def length(b): return LEAD + cut(b)[2] + TAIL
def flow(place, v, ax='Z'):
    for f in place['flow']: f.inputs[ax].default_value = v
def shakecam(cam, k, seed): r = random.Random(seed); cam.location = cam['at']; cam.location.x += r.uniform(-k, k); cam.location.z += r.uniform(-k, k)
def guests(place, spots, ns=range(20, 29), cases=0, look=0, still=True, sh=None, quiet='rest', seed=1, z=0):
    """A crowd. spots: (x, y, turn). The nine guests are posed once each and repeated as instances after that."""
    r = random.Random(seed); ns = list(ns); r.shuffle(ns); done = []
    for i, (x, y, t) in enumerate(spots):
        w = f'guest{ns[i % len(ns)]}'
        if i < len(ns):
            if w not in U.CAST: U.guest(int(w[5:]), int(w[5:]) not in (21, 25, 27))
            p = actor(w); st = dict(down, at=(x, y, z), turn=t + r.uniform(-6, 6), nod=(-7 + r.uniform(-5, 6), look + r.uniform(-7, 7), r.uniform(-9, 9)), lid=(24, -26, 6), body=(r.uniform(-1, 4), r.uniform(-3, 3), 0)); show = ()
            if cases and r.random() < cases: give(p, 'case', 1, (0, .0, -.02), (0, 0, r.uniform(-20, 20)), plumb=True); st.update(aR=(-.26, -.02, .60), hR='grip'); show = ('case',)
            pf = P.Perf(p, [(0, st)], quiet=quiet, gest=0, pant=.9, stare=1, seed=i + 2, show=show); P.put(p, pf.state(0)); (sh.cast if not still and i < still_n(still, len(ns)) else done).append((p, pf))
            if not hasattr(p, 'pack'):
                c = bpy.data.collections.new(w); p.pack = c; [c.objects.link(o) for o in [p.root, *p.root.children_recursive]]
        else:
            p = actor(w); q = bpy.data.objects.new('again', None); q.instance_type = 'COLLECTION'; q.instance_collection = p.pack; bpy.context.scene.collection.objects.link(q); bpy.context.view_layer.update(); q.matrix_world = Matrix.Translation((x, y, 0)) @ Matrix.Rotation((t + r.uniform(-6, 6)) * D, 4, 'Z') @ Matrix.Scale(r.uniform(.95, 1.04), 4) @ p.root.matrix_world.inverted()
    if sh is not None: sh.still += done
    return done
still_n = lambda s, n: n
def lights_on(ls, base, k):
    for l, e in zip(ls, base): l.data.energy = e * k
def storm(place): ls = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.location.y > 6.25]; return ls, [l.data.energy for l in ls]
flash = lambda t, at: max([0] + [1 if 0 <= t - a < .10 else .35 if t - a < .30 and t > a else 0 for a in at])
# ---------------------------------------------------------------- outside
@moment('est', at='outside')
def _(b, place):
    sh = Shot(b['len'], place); a, c, l = L.VIEW['outside']; G.camera(a, c, l, 9); ls = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.energy > 1000]; e = [x.data.energy for x in ls]; sky = [m for m in bpy.data.materials if m.name.startswith('storm')][0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; sh.full = True
    rain = R.U.locks('rain', [[(x, y, z), (x - .035, y, z - .30)] for x, y, z in ((random.Random(i).uniform(-6, 6), random.Random(i * 7).uniform(-7.5, 1), random.Random(i * 13).uniform(-.2, 7.5)) for i in range(420))], .0028, K.glow((.45, .60, .85), .30), None, .6)
    sh.tick = lambda t: (round(t, 2), flash(t, (1.35, 1.75, 3.6)))
    def ap(x): flow(place, x[0] * .16); lights_on(ls, e, 1 + 3.2 * x[1]); sky.default_value = .85 + 2.2 * x[1]; k = random.Random(int(x[0] * 6)); rain.location = (k.uniform(-.6, .6), k.uniform(-.4, .4), k.uniform(-1, 1))
    sh.apply = ap; return sh
# ---------------------------------------------------------------- the lobby
def glasscam(s=-1): return G.camera((-.62, 4.35, 1.42), (-.14 if s < 0 else -.20, 6.2, 1.42), 46 if s < 0 else 50, 2.0, (-.2, 6.35, 1.45), 2 if s < 0 else -1)
HAL = dict(aL=(.24, -.38, 1.24), aR=(-.24, -.38, 1.20), pL=OUT, pR=OUT, hL='flat', hR='flat', fL=(0, -.2, 1.2), fR=(0, -.2, 1.2), lid=(54, -52, 12), brow=(12, 24, 0))
def hammer(ts): return lambda t, i: next((-.0 + (abs(t - h) / .15) for n, h in enumerate(ts) if n % 2 == i and abs(t - h) < .15), 1.)
SNATCH = lambda g: [(g - .35, dict(nod=(0, 0, 0), brow=(20, 10, 0), lid=(60, -56, 0), look=(24, 0, 0))), (g, dict(quiet='scream', w=dict(at=11, body=16, aL=20, aR=20), at=(.05, 10.2, .8), body=(-46, 0, 20), aL=(.3, -.5, 1.2), aR=(-.3, -.5, 1.2), nod=(16, 0, 0))), (g + .5, dict(gone=True))]
def doorlight(dark): light('AREA', (-.6, 7.7, 2.3), (0, 6.6, 1.3), 60 if not dark else 46, (.5, .7, 1), .6); light('AREA', (-.18, 5.7, 2.3), (-.18, 6.7, 1.5), 40 if not dark else 14, (1, .74, .5) if not dark else (.5, .66, 1), .35)
@moment('glass')
def _(b, place):
    sh = Shot(length(b), place); dark = b['set'] == 'lobbydark'; doorlight(dark); glasscam(1 if b['node'] == 'sleeve' else -1); hits = (.15, .42, .75) if b['gest'] == 'bang' else (); m = (-.20, 6.64, 0, .16); say(b, 'halloran', place, m, sh, 'front', first=dict(HAL, look=(0, 0, 0)), hit=(lambda f: lambda t, i: .0 if False else (f(t, i) if t < 1.0 else 0.) * .9)(hammer(hits)) if hits else None, extra=[(0, HAL)] if b['gest'] == 'bang' else []); G.splat((-.42, 6.09, 1.50), .07, 5, (.8, 1.6), (90, 0, 0), 5) if b['node'] != 'sleeve' else None
    ls, e = storm(place); sh.tick = lambda t: flash(t, (1.9,)); sh.apply = lambda x: lights_on(ls, e, 1 + 7 * x); return sh
@moment('taken')
def _(b, place):
    sh = Shot(b['len'], place); ls, e = storm(place)
    if b['node'] == 'sleeve':
        doorlight(0); glasscam(1); act('halloran', [(0, dict(HAL, at=(-.20, 6.64, .16), turn=0, nod=(3, 30, 0), look=(20, 0, 0), aL=(.18, -.36, 1.20)))] + [(.5, dict(nod=(2, -20, 5), look=(-16, 0, 0)))] + SNATCH(1.15), sh, 'sad', trem=2, pant=8, stare=1); fl = (1.15, 2.5)
    else: # lights out: the four of them in the dark, and then who is standing out there
        G.camera((.50, -1.15, 1.75), (.0, 3.4, 1.16), 33, 2.4, (0, 2.0, 1.3), -2); [sh.still.append(bystander(w, place, (*place['marks'][w][:2], t), 'door', first=dict(nod=(0, 0, 0)))) for w, t in (('dee', 168), ('marcus', -166), ('rosalind', 150), ('toby', -150))]; act('gary', [(0, dict(down, at=(.02, 6.85, 0), turn=0, nod=(-2, 0, 0), look=(0, 0, 0), lid=(40, -34, 0), gone=True)), (.95, dict(gone=False)), (1.9, dict(nod=(-2, 0, 16))), (2.75, dict(gone=True))], sh, 'grin', stare=1, pant=.8); fl = (.95, 1.3, 1.95, 2.72); light('AREA', (-.4, 6.0, 1.9), (0, 6.9, 1.4), 9, (.6, .75, 1), .3)
    sh.tick = lambda t: flash(t, fl) if b['node'] == 'sleeve' else (.25 if .9 < t < 2.8 else 0) + flash(t, fl); sh.apply = lambda x: lights_on(ls, e, 1 + 8 * x); sh.full = b['node'] == 'dark'; return sh
def gangwide(sh, place, who=('dee', 'marcus', 'rosalind', 'toby')):
    for w in who: sh.still.append(bystander(w, place, place['marks'][w], 'door' if w != 'toby' else 'dee', first=dict(nod=(0, 0, 0))))
def ganglight(): light('SPOT', (-1.0, -1.5, 2.5), (.05, 1.8, 1.05), 330, (1, .72, .43), .16, 40, .9); light('AREA', (-.2, 4.0, 3.0), (0, 1.8, 1.0), 85, (.36, .60, 1), .8); light('AREA', (-2.4, .1, 1.9), (-1.1, 1.4, 1.1), 26, WARM, .5); light('AREA', (2.6, 0, 2.0), (1.2, 1.5, 1.1), 26, (1, .6, .36), .5)
@moment('lightsout', at='lobby')
def _(b, place):
    sh = Shot(b['len'], place); gangwide(sh, place); ganglight(); act('halloran', [(0, dict(HAL, at=(.02, 6.6, 0), turn=0))], sh, 'E', trem=2, pant=8, stare=1); G.camera((.62, -1.95, 2.12), (-.02, 2.6, .98), 30, 2.0, (0, 1.75, 1.3), -2.5); dim = L.dimmer(); amb = light('AREA', (1.6, 3.6, 3.2), (-.2, 1.5, .8), 0, (.24, .40, 1), 1.6); sh.full = True; sh.tick = lambda t: 1. if t < .55 else .35 if t < .70 else .02
    def ap(k): dim(k); amb.data.energy = 60 * (1 - k)
    sh.apply = ap; return sh
@moment('two:dee')
def _(b, place):
    sh = Shot(length(b), place); m = place['marks']; say(b, 'marcus', place, m['marcus'], sh); sh.still.append(bystander('dee', place, (-.66, 1.55, 58), 'marcus')); G.camera((-.55, -.15, 1.45), (.10, 2.1, 1.20), 38, 2, (.45, 2.0, 1.35), 1); keylight(b['set'], m['marcus'], 1.35, -1); return sh
@moment('stairs')
def _(b, place):
    sh = Shot(length(b), place); m = (2.36, 3.82, -14, .46); say(b, 'pruitt', place, m, sh, 'front', first=dict(feet=(0, .02))); G.camera((1.35, .95, 1.12), (2.18, 3.8, 1.18), 40, 2.0, (2.3, 3.7, 1.55), -2); light('AREA', (1.2, 2.0, 2.6), (2.36, 3.8, 1.5), 42, WARM, .4); light('AREA', (3.2, 2.4, 1.0), (2.3, 3.8, 1.3), 15, GREEN, .4); light('AREA', (2.0, 5.6, 3.2), (2.36, 3.8, 1.6), 40, BLUE, .4); return sh
@moment('slip')
def _(b, place):
    sh = Shot(b['len'], place); act('marcus', [(0, dict(down, at=(2.10, 2.55, .0), turn=-16, walk=7, nod=(-6, 10, 0), brow=(8, 14, 0), lid=(48, -44, 6))), (.35, dict(walk=0, at=(1.9, 2.2, .06), w=dict(at=12, tip=9, aL=16, aR=16), tip=-24, feet=(-.34, .10), aL=(.50, -.2, 1.35), aR=(-.50, -.1, 1.38), hL='open', hR='open', nod=(16, 0, 0), brow=(20, 20, 0), lid=(60, -54, 0), quiet='scream')), (.72, dict(tip=-62, at=(1.8, 2.0, .12), feet=(-.42, .16))), (1.02, dict(at=(1.72, 1.75, .02), tip=-66, quiet='grit', aL=(.42, -.1, .8), aR=(-.42, -.1, .8)))], sh, 'rest', trem=.5); act('pruitt', [(0, dict(down, at=(2.62, 3.82, .46), turn=-20, nod=(-10, -10, 8), look=(-10, -8, 0), lid=(30, -28, 6)))], sh, 'smile', still=True); G.camera((.85, -.35, .95), (2.0, 2.9, .92), 36, 2.4, (2, 2.3, 1), -3); light('AREA', (.9, .9, 2.4), (2, 2.4, 1), 60, WARM, .4); light('AREA', (3.2, 1.2, .8), (2, 2.4, 1), 18, GREEN, .4); prop_ = G.prop('WetFloorSign_01', (1.25, 2.55, 0), 25, height=.6); return sh
# ---------------------------------------------------------------- the corridor
def halllight(y=0): light('AREA', (-.75, -.7 + y, 1.75), (-.1, 1.2 + y, 1.36), 34, (1, .74, .46), .30); light('AREA', (.6, -.6 + y, .35), (-.1, 1.2 + y, 1.3), 7, (.35, 1, .55), .3); light('AREA', (.9, 2.6 + y, 2.3), (0, 1.4 + y, 1.4), 26, (.18, .9, .50), .5)
@moment('squeak')
def _(b, place):
    sh = Shot(b['len'], place); tr = place['trolley']; halllight(); light('AREA', (0, 8.8, 2.2), (0, 6, .8), 90, (.2, .95, .5), .8); y = lambda t: 9.4 - 1.75 * t * (1 if int(t * 1.6) % 2 else .92); act('dennis', [(0, dict(down, turn=4, at=(0, 0, 0), walk=7, aL=(.32, -.36, .94), hL='grip', nod=(-8, 0, 9), look=(0, 0, -5), lid=(18, -24, 4)))], sh, 'smile', ride=lambda t: (-.28, y(t) + .1), stare=1, carry=1); place['trolley'].location.y = 9; G.camera((-.42, -.7, .62), (.10, 5.0, 1.05), 40, 2.2, (.1, 5.2, 1.0), 3); sh.movers = [tr]; sh.tick = lambda t: round(y(t), 3)
    def ap(v): tr.location = (.34, v - .30, .004 * (int(v * 9) % 2)); tr.rotation_euler.z = (84 + 3 * S(v * 5)) * D
    sh.apply = ap; return sh
@moment('givecase')
def _(b, place):
    sh = Shot(b['len'], place); place['trolley'].location = (.80, 4.3, 0); light('AREA', (-.9, -.5, 2.1), (.1, 1.3, 1.3), 46, (1, .74, .46), .3); light('AREA', (.95, .1, .4), (.1, 1.2, 1.2), 11, (.35, 1, .55), .3); light('AREA', (.9, 2.6, 2.3), (0, 1.4, 1.4), 28, (.18, .9, .5), .5); mp, _x = act('marcus', [(0, dict(down, at=(.42, -.1, 0), turn=170, aL=(.12, -.36, .90), aR=(-.12, -.36, .90), hL='grip', hR='grip', nod=(-2, 0, 0), sink=.03, walk=5, w=dict(at=5), brow=(14, 20, 0))), (.05, dict(at=(.38, .42, 0), aL=(.13, -.46, .98), aR=(-.13, -.46, .98))), (.6, dict(walk=0)), (.8, dict(aL=(.26, -.36, 1.10), aR=(-.26, -.36, 1.10), hL='open', hR='open', pL=OUT, pR=OUT, body=(-8, 0, 0))), (1.25, dict(at=(.75, -.5, 0), walk=6))], sh, 'grit', trem=1.4)
    dp, _x = act('dennis', [(0, dict(at=(.05, 1.35, 0), turn=6, nod=(-7, 0, 9), look=(0, 0, -5), brow=(12, 25, 0), lid=(38, -32, 12), aL=(.08, -.30, .90), aR=(-.08, -.30, .88), pL=IN, pR=IN)), (.35, dict(nod=(-14, 0, 0), look=(0, -14, 0), brow=(18, 14, 0), lid=(50, -40, 6), aL=(.18, -.44, .95), aR=(-.18, -.44, .95), pL=RIGHT, pR=LEFT)), (.85, dict(aL=(.10, -.33, .92), aR=(-.12, -.34, .84), pL=(-1, .5, 0), pR=(1, .5, 0), hL='flat', hR='flat', fL=(-.9, 0, 0), fR=(.9, 0, 0), quiet='smile', nod=(-6, 0, 14)))], sh, 'sad', stare=1); e, _o = goods('case'); G.camera((-.70, -1.05, 1.55), (.12, 1.2, 1.12), 35, 2.2, (.1, 1.2, 1.3), -1); sh.movers = [e]; sh.tick = lambda t: round(ez((t - .55) / .4), 2)
    def ap(u): bpy.context.view_layer.update(); a = mp.root.matrix_world @ V((0, -.42, 1.02)); c = dp.root.matrix_world @ V((0, -.235, 1.06)); e.location = a.lerp(c, u); e.rotation_euler.z = (170 * (1 - u) + 6 * u) * D
    sh.apply = ap; return sh
def chase(b, place, near):
    sh = Shot(length(b), place); tr = place['trolley']; v = 2.0; y = lambda t: 9.2 - v * t; k = near; G.camera((-.10, 0, 1.12 if not near else 1.24), (.0, 3, 1.12 if not near else 1.28), 27 if not near else 34, 2.4, (0, 2.1, 1.3), -4 if not near else 3); cam = bpy.context.scene.camera; ls = [light('AREA', (-.6, 0, 2.1), (0, 2, 1.2), 60, WARM, .3), light('AREA', (.9, .9, .5), (0, 2, 1.2), 16, (.35, 1, .55), .3), light('AREA', (0, 5.4, 2.4), (0, 3.2, 1.2), 60, (.2, .95, .5), .5)]; rel = [(o, o.location.y) for o in ls]; cy = cam.location.y; sh.full = True
    if not near: say(b, 'marcus', place, (-.38, 2.2, 4), sh, 'front', quiet='scream', first=dict(walk=15, aL=(.26, -.26, .86), aR=(-.26, -.26, .86), hL='grip', hR='grip', body=(4, 0, 0)), extra=[(LEAD + 1.0, dict(nod=(0, 46, 0), look=(26, 0, 0), body=(2, 0, 24))), (LEAD + 1.7, dict(nod=(6, 0, 0), look=(0, 0, 0), body=(6, 0, 0)))], ride=lambda t: (-.38, y(t) + 2.1), pant=12)
    if not near: act('dennis', [(0, dict(down, turn=2, walk=14, nod=(2, 0, 10), look=(0, 0, -5), lid=(50, -40, 0), brow=(12, 10, 0), aL=(.34, -.34, .98), aR=(-.10, -.52, 1.12), pR=FLOOR, hL='grip', hR='open', body=(6, 0, 0)))], sh, 'grin', carry=1, stare=1, ride=lambda t: (.20, y(t) + 3.5 + .3 * C(t * 1.3)))
    else: say(b, 'dennis', place, (.04, 2.0, 0), sh, 'front', quiet='grin', first=dict(walk=12.5, body=(4, 0, 0)), ride=lambda t: (.04, y(t) + 1.95), carry=1)
    sh.tick = lambda t: round(t, 2)
    def ap(t):
        q = random.Random(int(t * 6)); cam.location.y = cy + y(t); cam.location.z = (1.12 if not near else 1.24) + q.uniform(-.02, .02)
        for o, a in rel: o.location.y = a + y(t)
        tr.location = (.62, y(t) + (3.8 if not near else 9), 0); tr.rotation_euler.z = (86 + 5 * S(t * 9)) * D
    sh.apply = ap; return sh
@moment('chase')
def _(b, place): return chase(b, place, 0)
@moment('chasecu')
def _(b, place): return chase(b, place, 1)
# ---------------------------------------------------------------- the lift
def liftcrowd(place, sh, man=True):
    at = [(-.80, 2.62), (-.28, 2.72), (.26, 2.70), (.78, 2.70), (-.58, 2.12), (.62, 2.14), (-.90, 1.72), (.90, 1.70)]; guests(place, [(x, y, 180) for x, y in at], look=0, sh=sh, seed=5)
def doors(place, u):
    for e, s in zip(place['leaves'], (-1, 1)): e.location.x = s * (place['W'] / 2 + u * (place['W'] - .10))
@moment('liftopen')
def _(b, place):
    sh = Shot(b['len'], place); liftcrowd(place, sh); act('guest', [(0, dict(down, at=(.02, 2.12, 0), turn=180, nod=(-6, 0, 5))), (2.5, dict(nod=(-2, 44, 6), look=(18, 0, 0), w=dict(nod=4)))], sh, 'smile', pant=.8, stare=1); [sh.still.append(bystander(w, place, (x, y, t), 'lift', first=dict(nod=(0, 0, 0)))) for w, x, y, t in (('dee', -1.02, -.55, 166), ('toby', 1.12, -.40, -164))]; G.camera((.10, -3.0, 1.52), (.02, 1.9, 1.10), 33, 2.2, (0, 1.9, 1.3), -1.5); n = place['needle']; li = place['inside']; sh.full = True; sh.tick = lambda t: (round(ez((t - .9) / 1.3), 2), round(min(1, t / .7), 2))
    def ap(x): doors(place, x[0]); n.rotation_euler.y = (-60 + 60 * x[1]) * D; li.data.energy = 62
    sh.apply = ap; light('SPOT', (.5, -.6, 1.75), (.02, 2.1, 1.36), 34, (.85, 1, .75), .08, 17, .8); return sh
@moment('liftman')
def _(b, place): doors(place, 1); sh = Shot(length(b), place); liftcrowd(place, sh); say(b, 'guest', place, (.02, 1.98, 2), sh, 'front', extra=[(LEAD + cut(b)[2], dict(quiet='grin' if b['mood'] == 'eerie' else 'rest'))]); G.camera((-.25, -.05, 1.44), (.03, 1.98, 1.22), 40, 1.8, (0, 1.85, 1.35), -1.5); light('AREA', (-.7, .5, 1.9), (0, 2, 1.35), 15, (1, .86, .6), .3); light('AREA', (.8, .9, .8), (0, 2, 1.3), 5, GREEN, .3); return sh
@moment('press')
def _(b, place):
    doors(place, 1); sh = Shot(length(b), place); liftcrowd(place, sh); act('guest', [(0, dict(down, at=(.02, 1.98, 0), turn=2, nod=(-3, 20, 8), look=(16, 0, 0), lid=(48, -36, 0)))], sh, 'smile', still=True, stare=1); say(b, 'dee', place, (1.38, .62, -150), sh, 'guest', first=dict(nod=(2, -34, 0), look=(-20, 0, 0), turn=-172), extra=[(0, dict(nod=(2, -40, 4)))]); G.camera((2.15, -1.25, 1.55), (.95, 1.5, 1.14), 34, 2.4, (1.3, .7, 1.3), 2); light('AREA', (2.4, -.4, 2.0), (1.3, .7, 1.3), 34, WARM, .3)
    btn = place['buttons']; lit = K.glow((1, .55, .15), 6); sh.tick = lambda t: min(6, max(0, int((t - .3) / .28)))
    def ap(n):
        for i, o in enumerate(btn): o.data.materials[0] = lit if i < n else K.paint((.80, .74, .60), .3)
    sh.apply = ap; sh.movers = btn; return sh
@moment('liftclose')
def _(b, place): sh = Shot(b['len'], place); liftcrowd(place, sh); act('guest', [(0, dict(down, at=(.02, 1.98, 0), turn=0, nod=(-5, 0, 10), look=(0, 0, 0), lid=(52, -40, 0), brow=(4, -8, 0)))], sh, 'rest', stare=1, pant=.7); G.camera((-.05, -1.1, 1.44), (.02, 1.98, 1.24), 38, 2, (0, 1.9, 1.35), 0); light('AREA', (-.7, .2, 1.9), (0, 2, 1.35), 20, (1, .86, .6), .3); sh.full = True; sh.tick = lambda t: round(1 - ez((t - .15) / 1.15), 2); sh.apply = lambda u: doors(place, u); return sh
def inlift(place, sh, but=None):
    m = place['marks']; [sh.still.append(bystander(w, place, m[w], 'front', first=dict(nod=(-1, 0, 0), look=(0, 0, 0)))) for w in ('dee', 'rosalind', 'marcus', 'toby') if w != but]; guests(place, [(-.55, 1.42, 0), (.50, 1.36, 0), (-.95, 1.62, 0), (.95, 1.62, 0), (0, 1.75, 0)], sh=sh, seed=8)
    if but != 'guest': act('guest', [(0, dict(down, at=m['guest'], turn=-14, nod=(-6, -26, 6), look=(-16, 0, 0), lid=(44, -34, 0)))], sh, 'smile', still=True, stare=1)
@moment('cabin')
def _(b, place): sh = Shot(b['len'], place); inlift(place, sh, 'guest'); act('guest', [(0, dict(down, at=(.04, 1.10, 0), turn=0, nod=(-5, 0, 4), look=(0, 0, 0))), (1.3, dict(nod=(-8, -26, 12), look=(-18, 0, 0), w=dict(nod=3.5), lid=(46, -36, 0)))], sh, 'rest', stare=1, pant=.8); act('marcus', [(0, dict(down, at=place['marks']['marcus'], turn=-6, nod=(2, 0, 0), look=(0, 0, 0), lid=(54, -48, 6), brow=(14, 20, 0))), (1.6, dict(look=(-24, 0, 0)))], sh, 'grit', trem=1.4, pant=6); sh.still = [x for x in sh.still if x[0].who != 'marcus']; G.camera((.12, -1.55, 1.46), (0, .9, 1.16), 33, 2.6, (0, .6, 1.3), 1); return sh
@moment('cabincu')
def _(b, place): sh = Shot(length(b), place); m = place['marks'][b['who']]; inlift(place, sh, b['who']); r = {'guest': ('front' if b['look'] == 'wall' else 'rosalind')}.get(b['who'], 'front'); say(b, b['who'], place, m, sh, r, extra=[(LEAD + .5, dict(look=(20 if b['who'] == 'rosalind' else -18, 0, 0)))] if b['who'] in ('rosalind', 'marcus') else ()); h = 1.07 * U.CAST[b['who']]['tall'] + .22; G.camera((m[0] + .16, m[1] - 1.42, h - .02), (m[0] + (.10 if m[0] < 0 else -.08), m[1], h - .06), 46, 1.7, (m[0], m[1] - .15, h), 1.5); keylight('cabin', m, h, 1, .9); return sh
# ---------------------------------------------------------------- 412
@moment('sheet')
def _(b, place):
    sh = Shot(b['len'], place); [sh.still.append(bystander(w, place, (x, y, t), 'bed', first=dict(nod=(-4, 0, 0)))) for w, x, y, t in (('dee', -.72, .15, 146), ('rosalind', -1.3, .7, 124), ('marcus', 1.42, -.2, -160))]; G.camera((-.35, -1.75, 1.72), (.35, 2.4, .78), 30, 2.6, (.7, 2.0, .7), -1.5); light('AREA', (-.4, .3, 2.4), (.7, 2.2, .6), 30, (.6, .7, 1), .5); lamp = [o for o in bpy.data.objects if o.type == 'LIGHT' and abs(o.data.energy - 26) < .1][0]; win = [o for o in bpy.data.objects if o.type == 'LIGHT' and abs(o.data.energy - 75) < .1][0]; sh.full = True; sh.tick = lambda t: (1 if not (1.0 < t < 1.2 or 1.45 < t < 1.75) else .15, flash(t, (2.1, 2.45)))
    def ap(x): lamp.data.energy = 26 * x[0]; win.data.energy = 75 * (1 + 7 * x[1])
    sh.apply = ap; return sh
def cashbox(place):
    """The case from under the bed, open on the carpet."""
    e = bpy.data.objects.new('box', None); bpy.context.scene.collection.objects.link(e); br = K.brass(.25); le = K.cloth('brown_leather', (.40, .22, .12), .4, .5, .45, 0, .6); red = L.velvet((.42, .04, .07)); ps = [box((0, 0, .02), (.66, .46, .03), le), box((0, -.23, .09), (.66, .02, .16), le), box((0, .23, .09), (.66, .02, .16), le), box((-.33, 0, .09), (.02, .46, .16), le), box((.33, 0, .09), (.02, .46, .16), le), box((0, 0, .04), (.63, .43, .02), red)]; g = K.cloth('rough_linen', (.42, .58, .38), .2, .4, grey=.7); bd = K.paint((.85, .80, .66), .6); r = random.Random(2)
    for i in range(4):
        for j in range(3):
            for k in range(2): x, y, z, a = -.225 + i * .15, -.135 + j * .135, .075 + k * .05, r.uniform(-7, 7); ps += [box((x, y, z), (.132, .066, .044), g, (0, 0, 90 * 0 + a), .004), box((x, y, z), (.030, .068, .046), bd, (0, 0, a), .001)]
    card = [box((.10, .02, .155), (.15, .10, .003), K.paint((.88, .84, .74), .6), (0, 0, 14), .001)]; t = G.word('For your discretion.\nA. Vane', (.10, .02, .158), .018, K.paint((.08, .06, .10), .6), 14, extrude=.0004, tilt=0); lid = L.group(lambda: (box((0, -.23, 0), (.66, .46, .03), le), box((0, -.45, -.06), (.66, .02, .10), le), [box((s * .33, -.23, -.06), (.02, .46, .10), le) for s in (-1, 1)], box((0, -.23, -.02), (.62, .42, .02), red)), 'lid'); lid.location = (0, .24, .18); lid.parent = e
    for o in ps + card + [t]: o.parent = e
    return e, lid
@moment('cash')
def _(b, place):
    sh = Shot(b['len'], place); e, lid = cashbox(place); e.location = (-.55, .55, 0); e.rotation_euler.z = -8 * D; act('rosalind', [(0, dict(at=(-1.22, .98, 0), turn=48, sink=.40, feet=(.1, .05), body=(24, 0, 0), nod=(-16, 0, 6), look=(0, -12, 0), aL=(.16, -.44, .70), aR=(-.16, -.44, .70), pL=FLOOR, pR=FLOOR, hL='claw', hR='claw', brow=(8, 4, 6))), (.55, dict(aL=(.20, -.34, 1.0), aR=(-.20, -.34, 1.0))), (1.3, dict(aL=(.10, -.44, .82), aR=(-.10, -.44, .82), hL='open', hR='open', brow=(16, 10, 0), lid=(50, -40, 0), quiet='grin'))], sh, 'smile'); G.camera((-.20, -1.0, 1.22), (-.78, .85, .50), 34, 2.4, (-.6, .7, .5), 2); light('AREA', (-1.5, -.2, 1.9), (-.5, .7, .3), 34, (1, .70, .42), .35); light('AREA', (.8, .4, 1.4), (-.5, .7, .4), 16, (.36, .56, 1), .5); sh.movers = [lid]; sh.tick = lambda t: round(ez((t - .35) / .5), 2); sh.apply = lambda u: setattr(lid.rotation_euler, 'x', -112 * u * D); return sh
def doorway(place, open_, b=None, sh=None): place['hinge'].rotation_euler.z = open_ * D; place['hall'].data.energy = 44 + open_ * .8
@moment('steps')
def _(b, place):
    sh = Shot(b['len'], place); G.camera((-1.10, 1.35, .34), (-1.55, 3.4, .52), 40, 2.2, (-1.55, 3.4, .3), 2); glow = box((-1.55, 3.42, .012), (.82, .03, .034), K.glow((1, .60, .24), 7), bevel=0); shs = [box((0, 3.385, .018), (.13, .03, .04), K.paint((.01, .01, .01), .9, 0), bevel=0) for _ in (0, 1)]; light('AREA', (-1.55, 3.30, .05), (-1.4, 1.5, 0), 16, (1, .66, .34), .7, size_y=.05); light('AREA', (-.4, 1.2, 1.9), (-1.5, 3.3, .9), 20, (1, .7, .42), .3); light('AREA', (.6, .6, 1.6), (-1.5, 3.2, 1), 46, (.36, .56, 1), .6); sh.movers = [glow] + shs; ox = lambda t: -2.05 + .42 * min(t, 1.25) if t < 1.9 else -1.53 + .0 * t; sh.tick = lambda t: (round(ox(t), 2), round(ox(t - .25), 2) if t > .25 else -2.4)
    def ap(x): shs[0].location.x = x[0] + .02; shs[1].location.x = x[1] - .10
    sh.apply = ap; return sh
@moment('knock')
def _(b, place):
    sh = Shot(b['len'], place); m = place['marks']; hits = (.35, .62, .89); G.camera((-.75, -.25, 1.42), (-1.42, 3.3, 1.22), 36, 2.4, (-1.5, 3.2, 1.2), 2); act('dee', [(0, dict(down, at=(-1.02, 1.55, 0), turn=164, nod=(0, 0, 0), look=(0, 0, 0))), (.35, dict(body=(-6, 0, 0), sink=.03)), (1.2, dict(body=(0, 0, 0), sink=0))], sh, 'rest'); sh.still.append(bystander('toby', place, (-2.05, 1.7, -160), 'door')); light('AREA', (-.2, .8, 2.2), (-1.5, 3.2, 1.2), 30, (1, .7, .42), .4); light('AREA', (-2.3, 1.0, 1.6), (-1.5, 3.2, 1.2), 14, (.3, .5, 1), .4); h = place['hinge']; sh.movers = [h]; sh.tick = lambda t: 1.6 if any(0 <= t - x < .17 for x in hits) else 0 if t < 1.9 else round(-9 * ez((t - 1.9) / .6), 1); sh.apply = lambda a: setattr(h.rotation_euler, 'z', a * D); return sh
@moment('doorway')
def _(b, place):
    ajar = dict(knock1=48, knock3=74, later2=66).get(b['id'], 66); doorway(place, -ajar); sh = Shot(length(b), place); m = (-1.50, 3.62, 2); say(b, 'pruitt', place, m, sh, 'front', gest='mop' if ajar > 45 else 'none', extra=[(LEAD + cut(b)[2] - .1, dict(quiet='grin'))] if b['id'] == 'later2' else ()); G.camera((-.86, 1.60, 1.26), (-1.44, 3.6, 1.10), 40 if ajar > 50 else 46, 1.9, (-1.5, 3.5, 1.2), -2); light('AREA', (-.6, 2.0, 1.9), (-1.5, 3.6, 1.15), 15, (1, .72, .46), .3); light('AREA', (-1.9, 4.6, 2.2), (-1.5, 3.7, 1.2), 34, (1, .62, .34), .4); light('AREA', (-2.4, 2.0, .9), (-1.5, 3.6, 1.1), 6, (.3, .5, 1), .3); return sh
PRONE = lambda x, y, t: dict(at=(x, y, .17), tip=90, turn=t, nod=(70, 0, 0), look=(0, 0, 0), aL=(.16, -.10, 1.16), aR=(-.16, -.10, 1.16), pL=OUT, pR=OUT, hL='flat', hR='flat', fL=(-.3, 0, 1), fR=(.3, 0, 1), eL=(.6, .1, .95), eR=(-.6, .1, .95))
def underfour(place, sh, but=()):
    for w, (x, y, t) in place['marks'].items():
        if w in but or w == 'pruitt': continue
        k = PRONE(x, y, t); br, ld, hd, q, *_x = M[dict(marcus='scared', dee='uneasy', rosalind='dry', toby='terror')[w]]; L0 = U.CAST[w]['lids']; k.update(brow=br, lid=(L0[0] + ld[0], L0[1] + ld[1], L0[2] + ld[2])); act(w, [(0, k)], sh, q if q != 'E' else 'grit', still=True, stare=1)
@moment('shoes')
def _(b, place):
    sh = Shot(b['len'], place); underfour(place, sh); G.camera((.05, -1.45, .30), (0, .8, .26), 36, 3.2, (0, .4, .2), 0); act('pruitt', [(0, dict(down, at=(-1.9, 2.62, 0), turn=70, walk=5, w=dict(at=1.7))), (.05, dict(at=(.55, 2.62, 0))), (1.9, dict(walk=0, w=dict(turn=3), turn=4))], sh, 'smile', carry=1); return sh
@moment('under')
def _(b, place):
    sh = Shot(length(b), place); sc_ = b['id'] == 'under3'; give(actor('pruitt'), 'brush', 0, (0, -.02, 0), plumb=True); say(b, 'pruitt', place, (.36, 1.55, 0, 1.60), sh, 'front', gest='none', first=dict(roll=180, nod=(6, 0, 0), look=(4, 0, 0), aL=(.20, -.34, 1.30), hL='grip', pL=RIGHT), extra=[(.2 + i * .2, dict(aL=(.14 + .10 * (i % 2), -.40, 1.28))) for i in range(14)] if sc_ else (), show=('brush',)); G.camera((.10, -.10, .27), (.32, 1.5, .31), 46, 2, (.36, 1.35, .3), 2); light('AREA', (.9, .5, .30), (.36, 1.5, .3), 9, (1, .74, .46), .2); light('AREA', (-.4, .5, .4), (.3, 1.5, .3), 5, (.4, .6, 1), .2); return sh
@moment('undercu')
def _(b, place):
    sh = Shot(length(b), place); w = b['who']; x, y, t = place['marks'][w]; underfour(place, sh, (w, 'marcus' if w == 'dee' else 'x')); k = PRONE(x, y, t); ex = [(.3 + i * .22, dict(aR=(-.30 - .05 * (i % 2), -.10, 1.12), body=(0, 3 * (-1) ** i, 0))) for i in range(14)] if w == 'toby' else [(LEAD - .1, dict(nod=(66, 26, 0), look=(20, 0, 0)))]; p, pf = perform(w, place, (x, y, t), b['mood'], 'none', 'front', b); mo, env, d = cut(b); br, ld, hd, q, g, tr, pa = M[b['mood']]; L0 = p.d['lids']; k.update(brow=br, lid=(L0[0] + ld[0], L0[1] + ld[1], L0[2] + ld[2])); sh.cast.append((p, P.Perf(p, [(0, k)] + ex + [(LEAD + d * .5, dict(nod=(74, -8 if w == 'toby' else 20, 6)))], [(LEAD, mo, env)], q, .5, tr, pa))); hy = y - 1.07 * U.CAST[w]['tall'] - .2; G.camera((x + .22, hy - 1.25, .30), (x + .02, hy, .26), 50, 2, (x, hy, .2), -2); light('AREA', (x + .6, hy - .6, .50), (x, hy, .22), 5, (1, .74, .46), .2); light('AREA', (x - .7, hy - .2, .4), (x, hy, .22), 3, (.4, .6, 1), .2); return sh
def tuck(place, sh):
    bx, by, _z = place['bed']; place['sheet'].location.x += .24; q = K.cloth('quatrefoil_jacquard_fabric', (.40, .10, .14), .30, .5, .8, .3, .5); f = lambda P_: S_.smin(S_.box(P_, (0, 0, 0), (.37, .70, .10), .07), S_.ell(P_, (0, .0, .06), (.27, .66, .17)), .10) + S_.lumps(P_, .006, 14, 3); L.sculpt(f, q, (-.42, -.80, -.12), (.42, .80, .26), .011, (bx - .42, by - .34, .70)); return bx - .42, by
S_ = R.S
@moment('tucked')
def _(b, place):
    sh = Shot(b['len'], place); x, y = tuck(place, sh); act('marcus', [(0, dict(down, at=(x, y - .78, .60), tip=-90, turn=0, nod=(-30, 0, 0), look=(0, -8, 0), lid=(60, -54, 4), brow=(18, 22, 0))), (1.4, dict(nod=(-30, 0, 9), look=(-14, -6, 0)))], sh, 'grit', trem=1); act('pruitt', [(0, dict(at=(x - .62, y + .05, 0), turn=62, body=(20, 0, 0), nod=(-10, 0, 0), aL=(.10, -.44, .80), aR=(-.12, -.42, .80), pL=FLOOR, pR=FLOOR, hL='flat', hR='flat', lid=(20, -26, 8)))] + [(.3 + i * .42, dict(aL=(.10 + .05 * (i % 2), -.44, .84 - .05 * (i % 2)), aR=(-.12, -.42, .80 + .05 * (i % 2)))) for i in range(4)] + [(2.0, dict(body=(2, 0, 0), nod=(-6, 0, 12), aL=(.04, -.26, .96), aR=(-.04, -.26, .94), pL=RIGHT, pR=LEFT))], sh, 'smile'); G.camera((.75, -.45, 1.80), (.08, 2.3, .78), 34, 2.6, (.1, 2.2, .8), -1); light('AREA', (-.9, .3, 2.3), (.2, 2.3, .8), 40, (1, .7, .42), .4); return sh
@moment('bed')
def _(b, place): sh = Shot(length(b), place); x, y = tuck(place, sh); p, pf = say(b, 'marcus', place, (x, y - .78, 0, .60), sh, 'front', first=dict(tip=-90, nod=(-34, 0, 0), look=(0, -10, 0))); pf.keys = [(t, {k: ((-34 + v[0] * .4, v[1] * .5, v[2]) if k == 'nod' else v) for k, v in d.items() if k != 'body'}) for t, d in pf.keys]; G.camera((x + .30, y - 1.25, 1.62), (x + .06, y + .52, .80), 44, 2.2, (x, y + .5, .85), 2); light('AREA', (x - .9, y - .7, 1.9), (x, y + .5, .8), 22, (1, .7, .42), .3); light('AREA', (x + 1.2, y - .2, 1.6), (x, y + .5, .8), 12, (.36, .56, 1), .4); return sh
@moment('shutdoor', at='bedroom')
def _(b, place): sh = Shot(b['len'], place); act('dee', [(0, dict(down, at=(-1.50, 3.74, 0), turn=2, nod=(-6, 0, 0), look=(0, 0, 0), brow=(6, 20, 0), lid=(20, -30, 9), aR=(-.24, -.36, .86), hR='grip')), (.7, dict(nod=(-14, -6, 0), look=(0, -12, 0)))], sh, 'sad'); act('toby', [(0, dict(down, at=(-1.08, 1.75, 0), turn=172, nod=(-3, 0, 0), look=(0, 0, 0)))], sh, still=True); G.camera((-.40, -.15, 1.40), (-1.42, 3.2, 1.12), 38, 2.2, (-1.4, 3.3, 1.2), 1); light('AREA', (-1.2, 5.0, 2.2), (-1.4, 2.0, .6), 90, (1, .66, .34), .5); h = place['hinge']; sh.full = True; sh.tick = lambda t: round(-64 * (1 - ez((t - .7) / 1.2)), 1); sh.apply = lambda a: setattr(h.rotation_euler, 'z', a * D); return sh
@moment('locked', at='bedroom')
def _(b, place): b['set'] = 'bedroom'; sh = Shot(length(b) + .6, place); m = (-1.30, 2.95, 20); say(b, 'toby', place, m, sh, 'door', first=dict(sink=.52, feet=(-.36, .04), turn=30, body=(-8, 0, 0), aL=(.10, -.36, .66), aR=(-.08, -.36, .68), pL=IN, pR=IN), extra=[(0, dict(nod=(-6, 30, 6), look=(16, 0, 0)))]); G.camera((-.45, .95, .82), (-1.32, 2.95, .78), 40, 2, (-1.3, 2.8, .85), 0); light('AREA', (-1.75, 3.30, .06), (-1.3, 2.6, .8), 5, (1, .66, .34), .5, size_y=.05); light('AREA', (-.3, 2.2, 1.5), (-1.3, 2.9, .85), 13, (.36, .56, 1), .4); light('AREA', (-2.2, 2.0, 1.0), (-1.3, 2.9, .85), 6, (1, .7, .42), .3); return sh
# ---------------------------------------------------------------- the fourth floor
def tie(place, sh, b=None):
    t = place['trolley']; t.location = (.16, 2.05, 0); t.rotation_euler.z = 4 * D
    for o in t.children_recursive:
        if o.name.startswith(('case', 'coat')) or (o.parent and o.parent.name.startswith('case')): o.hide_render = True
    k = dict(at=(.16, 2.02, -.16), turn=-4, sink=.24, feet=(-.42, .05), aL=(.20, -.10, .70), aR=(-.20, -.10, .70)); rp = K.wool((.62, .48, .26), 1.5); U.locks('rope', [[(.16 + (.222 + .008 * S(i * 2)) * C(a), 2.02 - .03 + (.150 + .008 * S(i)) * S(a), z + .012 * S(a * 2 + i)) for a in (j * 6.283 / 16 for j in range(17))] for i, z in enumerate((.44, .475, .51, .575, .61))], .013, rp, None, 1); return k
@moment('tied')
def _(b, place):
    b['set'] = 'corridor4'; sh = Shot(b['len'] if 'act' in b else length(b), place); k = tie(place, sh)
    if 'act' in b: k.update(nod=(-4, 0, 0), look=(0, 0, 0), brow=(12, 24, 0), lid=(40, -38, 14)); act('toby', [(0, k), (.8, dict(nod=(-12, 0, 0), look=(0, -14, 0))), (1.6, dict(nod=(-2, -14, -8), look=(-10, 4, 0)))], sh, 'sad'); act('marcus', [(0, dict(at=(-.62, 2.05, 0), turn=62, nod=(-8, 0, 0), aL=(.10, -.42, .84), aR=(-.10, -.42, .80), hL='grip', hR='grip', body=(12, 0, 0), brow=(8, 18, 0))), (.5, dict(body=(2, 0, 0), aL=(.12, -.36, 1.0), aR=(-.10, -.30, .92))), (.9, dict(body=(12, 0, 0), aL=(.10, -.42, .84), aR=(-.10, -.42, .80))), (1.5, dict(body=(-2, 0, 0), aL=(.16, -.3, .9), hL='open', hR='open', aR=(-.16, -.3, .9)))], sh, 'grit'); G.camera((.28, -.55, 1.30), (-.05, 2.0, .92), 35, 2.4, (.1, 1.9, 1), 1)
    else: say(b, 'toby', place, (.16, 2.02, -4), sh, 'marcus', first=dict(k)); G.camera((-.12, .15, 1.12), (.14, 2.0, .92), 42, 2.2, (.16, 1.9, 1.05), 1)
    keylight('corridor4', (.16, 2.0, 0), 1.10, -1, 1.2); return sh
@moment('hallman')
def _(b, place): b['set'] = 'corridor4'; sh = Shot(length(b), place); place['trolley'].location.y = 8; guests(place, [(-.55, 3.4, 4), (.50, 3.3, -6), (0, 4.1, 0), (-.6, 4.8, 0), (.6, 4.9, 0), (0, 5.6, 0)], sh=sh, seed=3, quiet='rest'); say(b, 'guest', place, (-.05, 2.45, 2), sh, 'front', first=dict(aL=(.06, -.28, .86), aR=(-.06, -.28, .84), pL=IN, pR=IN)); G.camera((.18, .25, 1.42), (-.03, 2.6, 1.14), 38, 2.2, (0, 2.3, 1.35), -2); keylight('corridor4', (-.05, 2.45, 0), 1.35, 1, 1.2); return sh
# ---------------------------------------------------------------- the wedding
def pair(place, x, y, a, i, sh, t=0):
    """Two guests in a waltz hold."""
    for s in (0, 1):
        w = f'guest{20 + i * 2 + s}'; U.CAST.get(w) or U.guest(20 + i * 2 + s, (20 + i * 2 + s) not in (21, 25, 27)); q = a + s * 180
        def ride(t_, q=q): b_ = q + 55 * t_; return (x + .26 * S(-b_ * D) * -1, y + .26 * C(b_ * D), b_)
        act(w, [(0, dict(turn=0, walk=3.2, nod=(-5, 8, 7), lid=(20, -26, 6), look=(0, 0, 0), aL=(.34, -.24, 1.02), aR=(-.08, -.40, .96), pL=OUT, pR=RIGHT, hL='flat', hR='flat'))], sh, 'smile', ride=ride if t else (lambda t_, q=q: ride(0)), carry=1, stare=1, still=not t)
def couple(place, sh, groom='terror', still=True, bride=True):
    m = place['marks']
    if bride: p = actor('bride'); give(p, 'bouquet', 1, (.03, -.02, .02), plumb=True); act('bride', [(0, dict(at=(.24, 4.75, .17), turn=-4, nod=(-2, 0, 9), look=(0, 0, 0), lid=(46, -38, 4), brow=(12, 4, 0), aL=(.04, -.27, .84), aR=(-.04, -.28, .84), pL=RIGHT, pR=LEFT, hL='grip', hR='grip'))], sh, 'grin', still=still, stare=1, show=('bouquet',))
    br, ld, hd, q, g, tr, pa = M[groom]; act('groom', [(0, dict(down, at=(-.32, 4.80, .17), turn=5, nod=hd, look=(0, 0, 0), brow=br, lid=(58, -52, 14)))], sh, 'grit', still=still, trem=tr)
def ballroomlight(): light('SPOT', (-1.6, .2, 3.6), (0, 4.7, 1.0), 260, (1, .80, .62), .15, 34, .8); light('AREA', (1.8, .4, 2.6), (0, 3, .9), 60, (.8, .3, .62), .8)
@moment('ballroom')
def _(b, place):
    sh = Shot(b['len'], place); couple(place, sh); ballroomlight(); guests(place, [(-1.55, 3.6, 150), (-1.05, 2.9, 165), (1.15, 3.0, -160), (1.75, 3.7, -145), (1.45, 2.2, -165), (-1.9, 2.6, 150), (2.4, 2.8, -140)], sh=None, seed=6); ps = [k for k in AC.values() if k.who.startswith('guest2')]; [act(p.who, [(0, dict(down, at=tuple(p.root.location), turn=math.degrees(p.root.rotation_euler.z), nod=(-4, 0, 4), lid=(24, -26, 6))), (1.7 + .22 * i, dict(nod=(-3, 56 if p.root.location.x < 0 else -56, 8), look=(24 if p.root.location.x < 0 else -24, 0, 0), w=dict(nod=4, turn=3), turn=math.degrees(p.root.rotation_euler.z) + (40 if p.root.location.x < 0 else -40)))], sh, 'smile', stare=1, pant=.8, seed=i + 1) for i, p in enumerate(ps)]; G.camera((-.25, -1.75, 1.85), (-.05, 3.9, 1.22), 27, 3, (0, 3.6, 1.2), 1.5); return sh
def stagecu(b, place, who, foil):
    sh = Shot(length(b), place); m = dict(bride=(.24, 4.75, -6, .17), groom=(-.32, 4.80, 8, .17))[who]; ex = ()
    say(b, who, place, m, sh, b['look'] if b['look'] in ('groom', 'bride') else 'front', extra=ex); couple(place, sh, bride=who != 'bride') if False else None; o = 'groom' if who == 'bride' else 'bride'
    if foil: (couple(place, sh, bride=True, still=True), sh.still.__setitem__(slice(None), [x for x in sh.still if x[0].who == o]))
    h = 1.07 * U.CAST[who]['tall'] + .22 + .17; med = b['shot'] == 'med'; G.camera((m[0] + (.42 if who == 'bride' else -.34), m[1] - (2.5 if med else 1.62), h - .02), (m[0] + (-.12 if who == 'bride' else .10), m[1], h - (.34 if med else .10)), 44 if med else 52, 1.9, (m[0], m[1] - .15, h), 1.5); keylight('ballroom', m, h, 1 if who == 'bride' else -1, 1.1); return sh
for _i, _w in (('wed4', 'bride'), ('object2', 'bride'), ('suite2', 'bride'), ('wed8', 'bride'), ('wed7', 'groom'), ('object4', 'groom'), ('suite4', 'groom')): SPECIAL[_i] = (lambda w: lambda b, place: stagecu(b, place, w, True))(_w)
def fixid(node, who, n):
    c = [b['id'] for b in STORY['nodes'][node]['beats'] if b.get('who') == who]; return c[n]
for _n, _w, _k in (('wed', 'bride', 0), ('wed', 'bride', 1), ('wed', 'groom', 0), ('object', 'bride', 0), ('object', 'groom', 0), ('suite', 'bride', 0), ('suite', 'groom', 0)): SPECIAL[fixid(_n, _w, _k)] = (lambda w: lambda b, place: stagecu(b, place, w, True))(_w)
@moment('dance')
def _(b, place):
    sh = Shot(b['len'], place); ballroomlight(); [pair(place, x, y, a, i, sh, 1) for i, (x, y, a) in enumerate(((-1.35, 3.3, 20), (1.5, 3.2, 100), (1.0, 1.9, 200)))]
    def r(o): return lambda t: (.0 + .24 * S(-(o + 62 * t) * D) * -1, 3.9 + .24 * C((o + 62 * t) * D), o + 62 * t)
    act('bride', [(0, dict(turn=0, walk=3.4, nod=(-3, 6, 12), look=(0, 0, 0), lid=(46, -38, 4), aL=(.32, -.24, 1.02), aR=(-.08, -.40, .96), pL=OUT, pR=RIGHT, hL='flat', hR='flat'))], sh, 'grin', ride=r(30), carry=1, stare=1); act('groom', [(0, dict(turn=0, walk=3.4, nod=(4, -20, -8), look=(-12, 0, 0), lid=(58, -52, 14), brow=(14, 24, 0), aL=(.32, -.24, 1.02), aR=(-.08, -.40, .92), pL=OUT, pR=RIGHT, hL='flat', hR='flat'))], sh, 'grit', ride=r(210), carry=1, trem=2); G.camera((-.15, -1.45, 1.75), (.05, 3.6, 1.10), 28, 3, (0, 3.5, 1.2), -2); dots = [light('SPOT', (0, 1.6, 3.3), (0, 0, 0), 60, c, .01, 9, .2) for c in ((1, .4, .7), (.4, .8, 1), (1, .8, .4), (.6, 1, .7), (1, .5, .4), (.7, .5, 1))]; sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        place['disco'].rotation_euler.z = t * .7
        for i, o in enumerate(dots): a = t * .7 + i * 1.05; G.look(o, (2.6 * C(a), 3.6 + 2.2 * S(a), .4 + (i % 3) * .9))
    sh.apply = ap; return sh
@moment('bouquetdrop')
def _(b, place):
    sh = Shot(b['len'], place); act('bride', [(0, dict(down, at=(.30, 4.60, .17), turn=-4, aL=(.12, -.28, .80), aR=(-.12, -.28, .80), hL='open', hR='open', nod=(-10, 0, 0)))], sh, 'rest', still=True); act('groom', [(0, dict(down, at=(-.45, 4.4, .0), turn=-50, walk=0)), (1.05, dict(walk=15, w=dict(at=2.6), at=(-2.6, 2.4, 0)))], sh, 'grin'); e, o = goods('bouquet'); G.camera((-.28, 2.25, .34), (.12, 4.3, .38), 40, 2.0, (.14, 3.95, .2), 3); light('AREA', (-.7, 2.8, 1.5), (.1, 4, .2), 26, (1, .8, .6), .3); light('AREA', (1.2, 3, .6), (.1, 4, .2), 9, (.8, .3, .62), .3); sh.movers = [e]; sh.tick = lambda t: round(t, 2)
    def ap(t): u = max(0, t - .35); z = 1.05 - 4.2 * u * u; b1 = 0 if z > .13 else 1; u2 = max(0, u - .47); z2 = .13 + max(0, .9 * u2 - 4 * u2 * u2); e.location = (.16 - .05 * min(u, .8), 4.18 - .32 * min(u, .8), z if not b1 else z2); e.rotation_euler = (min(1.75, u * 3.6), min(.5, u), 0)
    sh.apply = ap; return sh
@moment('radio', at='ballroom')
def _(b, place): b['set'] = 'ballroom'; sh = Shot(length(b) + .5, place); x, y, t = place['dj']; ballroomlight(); say(b, 'marcusx', place, (x, y, t - 6), sh, 'front'); f = lambda q, r_: (x + q * C(t * D) + r_ * S(t * D), y + q * S(t * D) - r_ * C(t * D)); G.camera((*f(.30, 2.75), 1.52), (*f(.02, 0), 1.10), 36, 2.2, (x, y, 1.3), -1.5); keylight('ballroom', (x, y, t), 1.35, 1, 1.0); return sh
# ---------------------------------------------------------------- dinner
SIT = dict(sink=.20, feet=(-.30, 0), aL=(.16, -.36, .82), aR=(-.16, -.36, .82), pL=FLOOR, pR=FLOOR, hL='relaxed', hR='relaxed')
def seated(place, sh, but=(), eat=None):
    for w in ('dee', 'marcus', 'rosalind'):
        if w in but: continue
        x, y, t = place['marks'][w]; p, pf = bystander(w, place, (x, y, t), 'chef', first=dict(SIT)); sh.still.append((p, pf))
def dinelight(): light('AREA', (-.9, -.6, 2.2), (0, 2.1, 1.05), 60, (1, .72, .40), .5); light('AREA', (1.9, .2, 1.3), (.6, 2.1, 1.0), 18, (.9, .42, .16), .4)
@moment('dining')
def _(b, place): sh = Shot(b['len'], place); seated(place, sh); dinelight(); act('chef', [(0, dict(at=(1.75, 2.30, 0), turn=-34, nod=(0, -10, 0), look=(-10, 0, 0), aL=(.12, -.40, .98), pL=FLOOR, hL='grip', aR=(-.24, -.10, .74))), (.6, dict(aL=(.20, -.44, 1.06))), (1.3, dict(aL=(.10, -.38, 1.0))), (2.0, dict(aL=(.24, -.3, 1.0), aR=(-.38, -.24, 1.04), pL=UP, pR=UP, hL='open', hR='open', nod=(4, -16, 6)))], sh, 'smile'); G.camera((-.35, -1.55, 1.70), (.10, 2.0, 1.02), 29, 3, (0, 2, 1.2), 1.5); return sh
def table(b, place):
    """Anyone at the table, saying something."""
    who = b['who']; w = base(who); sh = Shot(length(b), place); m = place['marks'][who if who in place['marks'] else w]; h = 1.07 * U.CAST[w]['tall'] + .22 - (.20 if w != 'chef' else 0)
    if w == 'chef': seated(place, sh); say(b, 'chef', place, m, sh); med = b['shot'] == 'med'; G.camera((.62 if not med else .55, .62 if not med else -.30, h + .02), (1.70, 2.3, h - (.08 if not med else .30)), 48 if not med else 40, 2, (1.7, 2.15, h), -1.5); keylight('dining', m, h, -1, 1.35); return sh
    if b['node'] == 'togo': m = (.55 if w == 'marcus' else -.35, .35, -10 if w == 'marcus' else 24); place['marks'][w] = m; h += .20; say(b, who, place, m, sh); [sh.still.append(bystander('chef', place, place['marks']['chef'], 'dee'))]; G.camera((m[0] - .3, m[1] - 2.35, h), (m[0] + .06, m[1], h - .30), 42, 2.2, (m[0], m[1], h), 1); keylight('dining', m, h, 1, 1.2); return sh
    f = dict(SIT); ex = [(0, SIT)]
    if b['mood'] == 'bliss' or b['id'] == 'eat2': p = actor(who); give(p, 'spoon', 1, (0, -.01, .02), (10, 0, 0), plumb=True); ex = [(0, SIT), (0, dict(aR=(-.05, -.27, 1.02), pR=LEFT, hR='grip')), (LEAD + .3, dict(aR=(-.14, -.36, .86)))]
    if b['gest'] == 'mic': f = dict(sink=.20, feet=(-.3, 0)); ex = [(0, f)]
    if b['look'] == 'hands': ex = [(0, SIT), (.1, dict(aL=(.12, -.34, .96), aR=(-.12, -.34, .96), pL=UP, pR=UP, hL='open', hR='open'))]
    say(b, who, place, m, sh, first=f, extra=ex, show=('spoon',) if b['mood'] == 'bliss' else ('mic',) if b['gest'] == 'mic' else ()); [seated(place, sh, (w,))]; s = 1 if m[0] < .5 else -1; G.camera((m[0] + s * .30, m[1] - 1.72, h + .05), (m[0] + s * .03, m[1], h - .13), 50, 2, (m[0], m[1] - .15, h), 1.2); keylight('dining', m, h, -s, 1.25); return sh
for _b in BEATS.values():
    if _b['set'] == 'dining' and 'say' in _b: SPECIAL[_b['id']] = table
@moment('spoons')
def _(b, place):
    sh = Shot(b['len'], place); dinelight(); seated(place, sh, ('dee', 'marcus', 'rosalind')); sh.still.append(bystander('chef', place, place['marks']['chef'], 'dee', mood='menace'))
    for w in ('dee', 'marcus', 'rosalind'): x, y, t = place['marks'][w]; give(actor(w), 'spoon', 1, (0, -.01, .02), (10, 0, 0), plumb=True); act(w, [(0, dict(SIT, at=(x, y, 0), turn=t, hR='grip', pR=LEFT, aR=(-.10, -.40, .84), nod=(-10, 0, 0), look=(0, -14, 0)))] + [(q, d) for i in range(2) for q, d in ((.35 + i * 1.15, dict(aR=(-.05, -.27, 1.02), nod=(-3, 0, 0), look=(0, 0, 0), quiet='O')), (.85 + i * 1.15, dict(aR=(-.10, -.40, .84), nod=(-10, 0, 0), look=(0, -14, 0), quiet='smile', lid=(4, -26, 6))))], sh, 'rest', show=('spoon',), gest=0, seed=5)
    G.camera((.0, -.95, 1.42), (.06, 2.1, .98), 32, 3, (0, 2, 1.1), 0); return sh
@moment('spoon1')
def _(b, place): sh = Shot(b['len'], place); m = place['marks']['marcus']; give(actor('marcus'), 'spoon', 1, (0, -.01, .02), (10, 0, 0), plumb=True); seated(place, sh, ('marcus',)); act('marcus', [(0, dict(SIT, at=(m[0], m[1], 0), turn=m[2], hR='grip', pR=LEFT, aR=(-.10, -.40, .86), nod=(-6, 0, 4), look=(0, -12, 0), brow=(10, 20, 0), lid=(50, -44, 8))), (.5, dict(aR=(-.06, -.32, .98), look=(0, -6, -6))), (1.15, dict(aR=(-.04, -.26, 1.03), quiet='O', nod=(0, 0, 0))), (1.55, dict(quiet='rest', aR=(-.10, -.38, .90), lid=(-6, -24, 8), brow=(12, 20, 0))), (2.0, dict(quiet='smile', nod=(5, 0, 8)))], sh, 'grit', show=('spoon',), gest=0); h = 1.12; G.camera((m[0] + .32, m[1] - 1.62, h + .06), (m[0] + .02, m[1], h - .10), 50, 2, (m[0], m[1] - .15, h), 1); keylight('dining', m, h, -1, 1.25); return sh
# ---------------------------------------------------------------- the spa
def bathers(place, sh): guests(place, [(-1.5, 4.2, 176), (-.6, 4.55, 184), (.45, 4.35, 178), (1.45, 4.5, 182), (-1.05, 3.5, 186), (1.0, 3.55, 174)], sh=sh, seed=4, z=-.80)
@moment('spa')
def _(b, place): sh = Shot(b['len'], place); bathers(place, sh); p = actor('vane'); give(p, 'glass', 1, (0, -.01, .02), plumb=True); act('vane', [(0, dict(at=(.98, 1.38, -.12), turn=-4, sink=.24, feet=(-.62, .02), body=(-24, 0, 0), nod=(-10, -18, 0), look=(-8, 0, 0), aL=(.30, -.06, .74), aR=(-.24, -.34, .92), hR='grip', pR=LEFT)), (1.6, dict(aR=(-.08, -.26, 1.06), nod=(2, -10, 0))), (2.7, dict(aR=(-.24, -.36, .94), nod=(-10, -26, 0), look=(-14, 0, 0)))], sh, 'smile', show=('glass',)); G.camera((-1.05, -1.75, 1.75), (.12, 3.0, .80), 26, 3, (.4, 1.9, .8), 1.5); light('AREA', (-.6, -.6, 2.4), (.9, 1.4, .7), 46, (1, .8, .6), .4); sh.full = True; sh.tick = lambda t: round(t, 2); sh.apply = lambda t: flow(place, t * .10); return sh
def drops(at, n=46, seed=2): r = random.Random(seed); g = K.glass((.7, 1, .95), .02); return [(ball((0, 0, -5), r.uniform(.018, .055), g), r.uniform(0, 6.28), r.uniform(.3, 1.5), r.uniform(2.2, 4.4)) for _ in range(n)]
@moment('splash')
def _(b, place):
    sh = Shot(b['len'], place); n = b['node']; h = .75; bathers(place, sh); act('vane', [(0, dict(down, at=(.15, 1.42, 0), turn=-8, nod=(-2, 0, 0), look=(-10, 0, 0), brow=(4, -8, 0))), (h - .1, dict(w=dict(tip=6, at=5, aL=16, aR=16), aL=(.46, -.30, 1.25), aR=(-.46, -.30, 1.3), hL='open', hR='open', nod=(8, 0, 0), brow=(20, 20, 0), lid=(54, -46, 6), quiet='scream', tip=-50, at=(.15, 2.0, -.05))), (h + .38, dict(at=(.15, 2.6, -1.1), tip=-85)), (h + .7, dict(gone=True))], sh, 'rest', trem=.4)
    push = {'bags': [('dennis', .80, 1.0, -132)], 'grab': [('rosalind', -.62, 1.10, 128), ('dee', .95, 1.05, -128)], 'bill': [('pruitt', -.62, 1.10, 128), ('chef', 1.05, 1.0, -126)]}[n]
    for w, x, y, t in push: act(w, [(0, dict(down, at=(x, y - .25, 0), turn=t, nod=(-2, 0, 0))), (.25, dict(at=(x, y, 0), walk=5)), (h - .22, dict(walk=0, w=dict(aL=16, aR=16), aL=(.13, -.46, 1.02), aR=(-.13, -.46, 1.02), pL=OUT, pR=OUT, hL='flat', hR='flat', fL=(0, 0, 1), fR=(0, 0, 1), body=(14, 0, 0))), (h + .5, dict(body=(0, 0, 0), aL=down['aL'], aR=down['aR']))], sh, 'smile')
    place['lounger'].location.x = 2.6; G.camera((-.55, -1.35, 1.55), (.15, 2.0, .84), 31, 3, (.15, 1.6, .9), -2); light('AREA', (-1.2, -.6, 2.2), (.15, 1.5, .9), 60, (1, .8, .6), .4); dr = drops(0); T0 = h + .42; sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        flow(place, t * .10 + (.3 * max(0, t - T0)))
        for o, a, v, z in dr: u = t - T0; q = u if u > 0 else 0; o.location = (.15 + v * C(a) * q, 2.45 + v * .7 * S(a) * q, -.10 + z * q - 4.9 * q * q) if 0 < u < 1.2 else (0, 0, -5); o.scale = (1, 1, 1.3)
    sh.apply = ap; return sh
@moment('pool')
def _(b, place): sh = Shot(length(b), place); bathers(place, sh); say(b, 'vane', place, (.05, 2.55, 0, -.72), sh, 'front', first=dict(aL=(.36, -.30, 1.16), aR=(-.34, -.30, 1.10), hL='claw', hR='claw', pL=OUT, pR=OUT, fL=(0, 0, 1), fR=(0, 0, 1)), extra=[(.2 + i * .3, dict(aL=(.36, -.30, 1.22 - .2 * (i % 2)), aR=(-.34, -.30, 1.04 + .2 * (i % 2)))) for i in range(16)]); G.camera((-.30, .72, .95), (.05, 2.5, .50), 42, 2, (.05, 2.4, .6), 3); light('AREA', (-.8, 1.1, 1.6), (.05, 2.5, .6), 26, (1, .8, .6), .3); sh.tick = lambda t: round(t, 2); sh.apply = lambda t: flow(place, t * .16); return sh
@moment('keysthrow')
def _(b, place):
    sh = Shot(b['len'], place); m = place['marks']['vane']; act('vane', [(0, dict(at=(m[0], m[1], 0), turn=m[2], nod=(0, -6, 0), look=(-10, 0, 0), aR=(-.18, -.30, .92), hR='grip', pR=UP, aL=(.10, -.30, .92), hL='relaxed', pL=UP)), (.35, dict(aR=(-.26, -.10, 1.0))), (.62, dict(aR=(-.16, -.46, 1.16), hR='open', fR=(0, -.4, .6), w=dict(aR=22))), (1.1, dict(aR=(-.2, -.2, .8), nod=(-8, 4, 0), look=(4, -14, 0)))], sh, 'smile'); e, o = goods('keys'); h = 1.4; G.camera((.30, -1.45, 1.36), (.82, .95, 1.05), 40, 2.2, (.9, .9, 1.2), 1.5); keylight('spa', m, h, -1, 1.3); sh.movers = [e]; sh.tick = lambda t: round(t, 2)
    def ap(t): u = t - .70; e.location = (.62 - .50 * u, .62 - 2.4 * u, 1.18 + 1.2 * u - 2.6 * u * u) if u > 0 else (0, 0, -5); e.rotation_euler = (u * 9, u * 5, 0); e.scale = (1.5,) * 3
    sh.apply = ap; return sh
@moment('vaneeats')
def _(b, place): sh = Shot(b['len'], place); m = place['marks']['vane']; give(actor('vane'), 'bowl', 1, (.10, -.02, -.02), plumb=True); act('vane', [(0, dict(at=(m[0], m[1], 0), turn=m[2], nod=(-12, 0, 0), look=(0, -14, 0), aL=(.09, -.32, .92), aR=(-.09, -.32, .92), pL=UP, pR=UP, hL='relaxed', hR='relaxed', brow=(10, 14, 0))), (.4, dict(aL=(.09, -.27, 1.05), aR=(-.09, -.27, 1.05), nod=(10, 0, 0), quiet='O', lid=(-8, -24, 6))), (1.5, dict(aL=(.09, -.32, .94), aR=(-.09, -.32, .94), nod=(2, 0, 8), quiet='smile', lid=(4, -26, 6))), (2.1, dict(nod=(0, 0, 0), lid=(40, -34, 0), brow=(12, 6, 0), quiet='rest'))], sh, 'smile', show=('bowl',), gest=0); G.camera((.55, -.75, 1.36), (.92, .95, 1.18), 44, 2, (.9, .8, 1.3), -1.5); keylight('spa', m, 1.4, -1, 1.1); return sh
# ---------------------------------------------------------------- the van
VSIT = dict(sink=.18, feet=(-.34, 0), aL=(.12, -.34, .74), aR=(-.12, -.34, .74), pL=FLOOR, pR=FLOOR)
def vm(place, w): x, y, t = place['marks'][w]; return (x, y, t)
CREW = dict(deal=('dee', 'vane'), e_valet=('dee', 'rosalind'), e_left=('dee', 'rosalind', 'marcus'), e_song=('dee', 'rosalind'), e_room=('dee', 'dennis', 'marcus', 'rosalind'), e_vacancy=('dee', 'marcus', 'rosalind'))
SEAT = dict(e_valet=dict(dee=(-.42, .78, 3)), e_room=dict(dee=(.42, .78, -2), dennis=(-.42, .78, 3)), e_vacancy=dict(dee=(.42, .78, -2), marcus=(-.42, .78, 3), rosalind=(-.42, 1.98, 3)), e_left=dict(dee=(.42, .78, -2), rosalind=(-.42, .78, 3), marcus=(.46, 1.98, -3)), e_song=dict(dee=(.42, .78, -2), rosalind=(-.42, .78, 3)))
@moment('van', 'vancu')
def _(b, place):
    b['set'] = 'van'; sh = Shot(length(b), place); n = b['node']; place['marks'].update(SEAT.get(n, {})); w = b['who']; m = place['marks'][w]; crew = [x for x in CREW[n] if x != base(w) and x != w]; drv = m[0] > .2 and m[1] < 1; f = dict(VSIT); moving = n != 'e_valet'
    if drv: f.update(aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip')
    ex = [(0, {k: v for k, v in f.items() if not (k[0] in 'ap' and b['gest'] not in ('none', 'drive')) and not (k == 'hR' and b['gest'] in ('drink', 'read', 'mic', 'up'))})]; say(b, w, place, m, sh, first=f, extra=ex)
    for q in crew: mm = place['marks'][q]; d = mm[0] > .2 and mm[1] < 1; p, pf = bystander(q, place, mm, w if n in ('e_valet',) or b['mood'] in ('panic', 'joy') else 'front', first=dict(VSIT, **(dict(aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip') if d else {})), mood='bored' if q == 'vane' else None); sh.still.append((p, pf))
    h = 1.07 * U.CAST[w]['tall'] + .22 - .18
    if b['shot'] == 'van': G.camera((-.12, -1.42, 1.34), (.0, 1.0, 1.10), 36, 2.6, (m[0], m[1] - .15, h), 1)
    elif m[1] > 1.5: G.camera((0, m[1] - .84, h + .08), (m[0] * .97, m[1], h - .05), 26, 1.9, (m[0], m[1] - .15, h), 1.2) # from between the front seats
    elif U.CAST[w]['tall'] < .95: G.camera((m[0] * .50, m[1] - 1.24, h + .16), (m[0] * .97, m[1], h - .06), 40, 1.9, (m[0], m[1] - .15, h), 1.2) # over the dashboard
    else: G.camera((m[0] * .55 + (.10 if m[0] < 0 else -.10), m[1] - 1.62, h + .04), (m[0] * .96, m[1], h - .06), 50, 1.9, (m[0], m[1] - .15, h), 1.2)
    v = place['van']; sh.full = moving and b['shot'] == 'van'; k = keylight('van', m, h, 1, .8); return sh
@moment('gary')
def _(b, place): b['set'] = 'van'; place['marks'].update(SEAT['e_valet']); sh = Shot(b['len'], place); sh.still.append(bystander('dee', place, (-.42, .78, 3), 'driver', first=dict(VSIT, lid=(52, -46, 0)), mood='shock')); sh.still.append(bystander('rosalind', place, place['marks']['rosalind'], 'driver', first=dict(VSIT), mood='shock')); act('gary', [(0, dict(VSIT, at=(.42, .78, -.62), turn=-2, nod=(-30, 0, 0), look=(0, 0, 0), aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip', lid=(40, -34, 0))), (.7, dict(at=(.42, .78, 0), w=dict(at=5, nod=5))), (1.05, dict(nod=(-2, 0, 0))), (1.45, dict(nod=(-3, -28, 10), look=(-14, 0, 0)))], sh, 'grin', stare=1, pant=.8); G.camera((.02, -1.42, 1.36), (.05, 1.0, 1.10), 36, 2.6, (.3, .7, 1.2), 1); keylight('van', (.42, .78, 0), 1.2, 1, .8); return sh
@moment('garycu')
def _(b, place): b['set'] = 'van'; place['marks'].update(SEAT['e_valet']); sh = Shot(length(b) + .4, place); m = (.42, .78, -2); say(b, 'gary', place, m, sh, 'front', first=dict(VSIT, aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip'), extra=[(LEAD + cut(b)[2], dict(quiet='grin'))]); sh.still.append(bystander('rosalind', place, place['marks']['rosalind'], 'driver', first=dict(VSIT), mood='shock')); G.camera((.16, -.82, 1.28), (.38, .78, 1.12), 48, 1.9, (.42, .62, 1.2), 2); keylight('van', m, 1.2, -1, .8); return sh
# ---------------------------------------------------------------- dawn
LINE = [(.30, .55, 178), (.12, 1.15, 182), (.42, 1.75, 176), (.10, 2.35, 180), (.40, 2.95, 184), (.14, 3.55, 178), (.38, 4.15, 182), (.12, 4.75, 180), (.40, 5.3, 180)]
QUEUE = [(-1.15, 2.55, -86), (-.72, 2.95, -80), (-.30, 3.25, -84), (.12, 3.05, -92), (.55, 3.35, -86), (.98, 3.10, -90), (1.42, 3.4, -88), (1.75, 2.95, -96), (1.65, 2.35, -100), (1.2, 2.2, -90), (.35, 4.35, -120), (-.35, 4.6, -130), (.85, 4.9, -140), (-.75, 4.05, -100), (.1, 5.5, -160), (.6, 5.75, -170), (1.55, 4.3, -110)]
def dawnlight(): light('AREA', (-1.4, -1.6, 2.6), (0, 2.6, 1), 70, (1, .70, .46), .8); light('AREA', (2.4, -.8, 2.2), (.6, 2.6, 1), 40, (.45, .52, .95), .8)
@moment('queue')
def _(b, place): sh = Shot(b['len'], place); dawnlight(); guests(place, QUEUE, sh=None, cases=.75, seed=9); [act(p.who, [(0, dict(at=tuple(p.root.location), turn=math.degrees(p.root.rotation_euler.z), nod=(-5, 0, 5 * (-1) ** i), lid=(24, -26, 6), aL=down['aL'], aR=(-.26, -.02, .60) if 'case' in p.props else down['aR'], pL=RIGHT, pR=LEFT, hR='grip' if 'case' in p.props else 'relaxed')), (.9 + .3 * i, dict(at=(p.root.location.x - .10, p.root.location.y, 0), walk=4, w=dict(at=5))), (1.5 + .3 * i, dict(walk=0))] + ([(3.0, dict(nod=(-3, 40, 8), look=(20, 0, 0), w=dict(nod=4)))] if i % 3 == 0 else []), sh, 'rest', stare=1, pant=.8, seed=i + 1, show=('case',) if 'case' in p.props else ()) for i, p in enumerate([k for k in AC.values() if k.who.startswith('guest2')])]; G.camera((.90, -1.85, 1.95), (.02, 2.9, .92), 28, 3, (.2, 2.8, 1.1), 1.5); return sh
@moment('rundoor')
def _(b, place): sh = Shot(b['len'], place); dawnlight(); guests(place, [q for q in QUEUE if q[0] < -.2 or q[0] > .9][:11], sh=sh, cases=.6, seed=9); [act(w, [(0, dict(down, turn=t, walk=15, aL=(.26, -.26, .86), aR=(-.26, -.26, .86), hL='grip', hR='grip', body=(6, 0, 0)))], sh, 'grit', ride=(lambda x, y0: lambda t_: (x, y0 + 2.35 * t_))(x, y0)) for w, x, y0, t in (('dee', .22, .4, 178), ('rosalind', .58, -.35, 182))]; G.camera((.42, -2.0, 1.45), (.30, 3.2, 1.02), 32, 2.8, (.3, 2.4, 1.1), -2.5); sh.full = True; sh.tick = lambda t: round(t, 2); sh.apply = lambda t: None; return sh
def deskcam(b=None, m=(-2.74, 3.02, 90), wide=0): h = 1.29; return G.camera((-.80 + wide, 2.66, 1.44), (-2.70, 3.02, h - .13), 46, 2.2, (-2.6, 3.02, h), 1)
@moment('desk')
def _(b, place): sh = Shot(length(b), place); w = b['who']; m = (-2.74, 3.02, 90); say(b, w, place, m, sh, 'front', first=dict(aL=(.20, -.34, .98), aR=(-.20, -.34, .98), pL=FLOOR, pR=FLOOR, hL='flat', hR='flat', fL=(0, -.8, .4), fR=(0, -.8, .4))); keylight('lobbydawn', m, 1.29, 1, 1.15); deskcam(); return sh
@moment('bell')
def _(b, place): sh = Shot(b['len'], place); m = (-2.62, 3.24, 90); T = 1.07; act('dee', [(0, dict(down, at=(m[0], m[1], 0), turn=90, nod=(-14, 0, 0), look=(0, -12, 0), aL=(.02, -.46, 1.24), pL=FLOOR, hL='flat', fL=(0, -.5, .2), body=(6, 0, 0), brow=(4, 12, 0))), (.9, dict(aL=(.04, -.52, 1.13), w=dict(aL=20))), (1.12, dict(aL=(.02, -.46, 1.26))), (1.6, dict(nod=(2, 0, 0), look=(0, 0, 0), brow=(8, 12, 0)))], sh, 'rest'); G.camera((-.95, 2.55, 1.34), (-2.05, 3.2, 1.17), 42, 1.9, (-1.80, 3.26, 1.12), 2); keylight('lobbydawn', m, 1.29, 1, 1.0); return sh
@moment('seawalk', at='shore')
def _(b, place):
    sh = Shot(b['len'], place); r = random.Random(3); U_ = [(f'guest{20 + i}', -1.5 + 3.1 * ((i * 5) % 9) / 8 + r.uniform(-.1, .1), -1.5 + .62 * i) for i in range(9)]
    for i, (w, x, y0) in enumerate(U_):
        U.CAST.get(w) or U.guest(int(w[5:]), int(w[5:]) not in (21, 25, 27)); p = actor(w)
        if i % 2 == 0: give(p, 'case', 1, (0, 0, -.02), plumb=True)
        act(w, [(0, dict(down, turn=180 + r.uniform(-5, 5), at=(0, 0, 0), walk=4.2, nod=(1, 0, 0), aR=(-.26, -.02, .60), hR='grip' if i % 2 == 0 else 'relaxed'))], sh, 'smile', ride=lambda t, x=x, y0=y0: (x, y0 + .55 * t), carry=1, show=('case',) if i % 2 == 0 else (), seed=i + 1)
    G.camera((-.75, -4.3, 1.55), (.35, 4, .95), 31, 4, (0, .8, 1), 1); sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        flow(place, t * .14)
        for (p, pf) in sh.cast: y = p.root.location.y; p.root.location.z = -max(0, (y - .1) / .42 * .12) if y < 3.2 else -.88
    sh.apply = ap; return sh
# ---------------------------------------------------------------- the questions: they wait, and fidget. Played there and back for as long as it takes
ASKS.update({'ask_open': dict(set='lobby', act='ask_open'), 'ask_hall': dict(set='corridor'), 'ask_lift': dict(set='lift'), 'ask_room': dict(set='bedroom'), 'ask_knock': dict(set='bedroom'), 'ask_bite': dict(set='corridor4'), 'ask_wed': dict(set='ballroom'), 'ask_dinner': dict(set='dining'), 'ask_spa': dict(set='spa'), 'ask_last': dict(set='lobbydawn')})
ALEN = 3.0
@moment('ask_open')
def _(b, place): sh = Shot(ALEN, place); doorlight(0); glasscam(-1); G.splat((-.42, 6.09, 1.50), .07, 5, (.8, 1.6), (90, 0, 0), 5); act('halloran', [(0, dict(HAL, at=(-.20, 6.64, .16), turn=0, nod=(0, -6, 6), look=(-6, 0, 0))), (.9, dict(nod=(-4, 6, 9), look=(4, 0, 0))), (1.7, dict(nod=(2, 40, 0), look=(24, 0, 0))), (2.4, dict(nod=(-2, 0, 4), look=(0, 0, 0)))], sh, 'sad', trem=1.6, pant=7); return sh
@moment('ask_hall')
def _(b, place): sh = Shot(ALEN, place); place['trolley'].location = (-.42, 2.2, 0); place['trolley'].rotation_euler.z = 96 * D; act('dennis', [(0, dict(at=(.28, 1.25, 0), turn=-14, nod=(-7, 0, 11), look=(0, 3, -5), brow=(12, 25, 0), lid=(38, -32, 12), aL=(.08, -.30, .92), aR=(-.08, -.30, .90), pL=IN, pR=IN)), (.8, dict(nod=(-10, -8, 6), look=(-14, -8, -4), aL=(.06, -.30, .88), aR=(-.09, -.31, .94))), (1.8, dict(nod=(-4, 4, -7), look=(0, 3, -5), brow=(14, 27, 0), aL=(.09, -.30, .93), aR=(-.06, -.30, .88)))], sh, 'smile'); light('AREA', (-.55, -.4, 1.75), (.28, 1.1, 1.36), 34, (1, .74, .46), .30); light('AREA', (.9, .2, .35), (.28, 1.1, 1.3), 7, (.35, 1, .55), .3); light('AREA', (.9, 2.6, 2.3), (.2, 1.4, 1.4), 26, (.18, .9, .50), .5); G.camera((-.18, -.62, 1.16), (-.12, 1.35, 1.18), 36, 1.8, (.25, 1.05, 1.38), 1); return sh
@moment('ask_lift')
def _(b, place): doors(place, 1); sh = Shot(ALEN, place); liftcrowd(place, sh); act('guest', [(0, dict(down, at=(.30, 1.72, 0), turn=-4, nod=(-4, 0, 9), look=(-4, 0, 0), lid=(48, -36, 0), aL=(.42, -.28, 1.02), pL=OUT, hL='flat', fL=(.2, -.6, 1))), (1.3, dict(nod=(-5, -10, -9), look=(-8, 0, 0)))], sh, 'grin', stare=1, pant=.8); G.camera((-.55, -.95, 1.46), (-.12, 1.9, 1.16), 36, 2, (.3, 1.6, 1.3), -1.5); light('AREA', (-.7, .2, 1.9), (.3, 1.7, 1.35), 20, (1, .86, .6), .3); return sh
@moment('ask_room')
def _(b, place): sh = Shot(ALEN, place); e, lid = cashbox(place); e.location = (-.62, .40, 0); lid.rotation_euler.x = -112 * D; m = place['marks']; act('dee', [(0, dict(down, at=(-.28, 1.15, 0), turn=-8, sink=.34, feet=(.08, .06), body=(14, 0, 0), nod=(-14, -10, 4), look=(-8, -12, 0), brow=(8, 14, 0), aL=(.14, -.34, .74), aR=(-.14, -.38, .80), hR='open', pR=FLOOR)), (1.0, dict(nod=(4, 34, 0), look=(20, 6, 0))), (2.0, dict(nod=(-14, -12, 4), look=(-8, -12, 0)))], sh, 'rest'); act('rosalind', [(0, dict(at=(-1.02, 1.10, 0), turn=14, sink=.34, feet=(.08, .06), body=(14, 0, 0), nod=(-12, 14, 6), look=(6, -8, 0), aL=(.12, -.40, .78), aR=(-.10, -.34, .74), brow=(10, 4, 8), hL='claw', pL=FLOOR))], sh, 'smile'); G.camera((-.35, -1.35, 1.25), (-.55, .95, .62), 34, 2.4, (-.6, .8, .6), 1); light('AREA', (-1.6, -.4, 1.9), (-.6, .9, .6), 36, (1, .70, .42), .35); light('AREA', (.8, .2, 1.4), (-.5, .9, .6), 17, (.36, .56, 1), .5); return sh
@moment('ask_knock')
def _(b, place): sh = Shot(ALEN, place); doorway(place, -74); act('pruitt', [(0, dict(at=(-1.50, 3.62, 0), turn=2, nod=(-3, 0, 9), look=(0, 3, 0), lid=(40, -32, 6), aL=(.29, -.31, .98), aR=(.25, -.32, .78), pL=RIGHT, pR=LEFT, hL='grip', hR='grip')), (1.3, dict(nod=(-4, 6, -9), look=(-6, 3, 0)))], sh, 'smile', stare=1, show=('mop',)); give(actor('pruitt'), 'mop', 1, (.05, -.02, .06), (4, 13, 0), plumb=True); G.camera((-.72, 1.15, 1.26), (-1.30, 3.6, 1.08), 36, 1.9, (-1.5, 3.5, 1.2), -2); light('AREA', (-.6, 2.0, 1.9), (-1.5, 3.6, 1.15), 15, (1, .72, .46), .3); light('AREA', (-1.9, 4.6, 2.2), (-1.5, 3.7, 1.2), 34, (1, .62, .34), .4); return sh
@moment('ask_bite')
def _(b, place): sh = Shot(ALEN, place); m = (.30, 1.75, -10); act('toby', [(0, dict(at=(m[0], m[1], 0), turn=m[2], nod=(-6, 0, 6), look=(0, 4, 0), brow=(12, 25, 0), lid=(42, -38, 14), aL=(.05, -.27, .92), aR=(-.04, -.29, .86), pL=IN, pR=IN)), (.9, dict(nod=(-13, -8, 4), look=(-8, -14, 0), aL=(.01, -.27, .90))), (1.9, dict(nod=(-5, -12, -6), look=(-14, 4, 0)))], sh, 'sad', trem=.8, pant=4); G.camera((-.30, .05, 1.34), (-.08, 1.75, 1.18), 40, 2, (.3, 1.6, 1.4), 1); keylight('corridor4', m, 1.35, -1, 1); return sh
@moment('ask_wed')
def _(b, place): sh = Shot(ALEN, place); couple(place, sh, still=False); ballroomlight(); guests(place, [(-1.6, 4.6, 40), (-1.3, 5.4, 25), (1.45, 4.7, -40), (1.7, 5.5, -25)], sh=sh, seed=6, quiet='smile'); G.camera((-.42, 2.05, 1.62), (-.14, 4.8, 1.30), 36, 2.4, (0, 4.6, 1.5), 1); keylight('ballroom', (0, 4.75, 0), 1.5, 1, 1.3); return sh
@moment('ask_dinner')
def _(b, place): sh = Shot(ALEN, place); seated(place, sh); dinelight(); act('chef', [(0, dict(at=(1.45, 2.42, 0), turn=-20, nod=(-6, -8, 4), look=(-8, 0, 0), brow=(-2, -10, 0), aL=(.20, -.16, .74), aR=(-.20, -.16, .74), pL=IN, pR=IN)), (1.3, dict(nod=(-9, 6, -5), look=(6, 0, 0)))], sh, 'smile', pant=1.4, stare=1); G.camera((-.42, -.55, 1.45), (.42, 2.2, 1.06), 34, 2.6, (1.0, 2.2, 1.3), 1); return sh
@moment('ask_spa')
def _(b, place): sh = Shot(ALEN, place); bathers(place, sh); m = (1.00, 1.05, -18); give(actor('vane'), 'keys', 1, (0, -.02, -.02), plumb=True); act('vane', [(0, dict(at=(m[0], m[1], 0), turn=m[2], nod=(1, -4, 5), look=(-4, 0, 0), aR=(-.17, -.37, 1.10), hR='grip', pR=OUT, fR=(0, 0, .3), aL=(.20, -.18, .74), pL=IN)), (.7, dict(aR=(-.13, -.37, 1.12))), (1.4, dict(aR=(-.19, -.37, 1.10), nod=(2, 4, -5))), (2.1, dict(aR=(-.14, -.37, 1.12)))], sh, 'smile', show=('keys',)); G.camera((-.15, -1.25, 1.42), (.42, 1.3, 1.08), 36, 2.4, (.95, .95, 1.3), 1); keylight('spa', m, 1.4, -1, 1.25); sh.tick = None; return sh
@moment('ask_last')
def _(b, place): sh = Shot(ALEN, place); dawnlight(); guests(place, QUEUE, sh=sh, cases=.75, seed=9); act('dee', [(0, dict(down, at=(-.62, .95, 0), turn=150, nod=(0, -14, 0), look=(-6, 0, 0), aL=(.12, -.22, .84), pL=IN)), (1.2, dict(nod=(0, 24, 4), look=(12, 0, 0)))], sh, 'rest'); act('rosalind', [(0, dict(down, at=(-1.14, .85, 0), turn=160, nod=(0, -10, 0)))], sh, 'rest'); G.camera((.70, -1.95, 1.80), (-.05, 2.9, .98), 29, 3, (.0, 2.2, 1.1), 1.5); return sh
