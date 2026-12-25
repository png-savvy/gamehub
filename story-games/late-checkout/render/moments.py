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
    sh = Shot(b['len'], place); [sh.still.append(bystander(w, place, (x, y, t), 'bed', first=dict(nod=(-4, 0, 0)))) for w, x, y, t in (('dee', -.72, .15, 146), ('rosalind', -1.3, .7, 124), ('marcus', 1.42, -.2, -160))]; G.camera((-.35, -1.75, 1.72), (.35, 2.4, .78), 30, 2.6, (.7, 2.0, .7), -1.5); light('AREA', (-.4, .3, 2.4), (.7, 2.2, .6), 30, (.6, .7, 1), .5); lamp = [o for o in bpy.data.objects if o.type == 'LIGHT' and abs(o.data.energy - 26) < .1][0]; win = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == "AREA" and o.data.energy > 70][0]; sh.full = True; sh.tick = lambda t: (1 if not (1.0 < t < 1.2 or 1.45 < t < 1.75) else .15, flash(t, (2.1, 2.45)))
    def ap(x): lamp.data.energy = 26 * x[0]; win.data.energy = 100 * (1 + 7 * x[1])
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
def tie(place, sh, b=None, o=(0, 0)):
    t = place['trolley']; t.location = (.16 + o[0], 2.05 + o[1], 0); t.rotation_euler.z = 4 * D
    for q in t.children_recursive:
        if q.name.startswith(('case', 'coat')) or (q.parent and q.parent.name.startswith('case')): q.hide_render = True
    k = dict(at=(.16 + o[0], 2.02 + o[1], -.16), turn=-4, sink=.24, feet=(-.42, .05), aL=(.20, -.10, .70), aR=(-.20, -.10, .70)); rp = K.wool((.62, .48, .26), 1.5); U.locks('rope', [[(.16 + o[0] + (.222 + .008 * S(i * 2)) * C(a), 2.02 + o[1] - .03 + (.150 + .008 * S(i)) * S(a), z + .012 * S(a * 2 + i)) for a in (j * 6.283 / 16 for j in range(17))] for i, z in enumerate((.44, .475, .51, .575, .61))], .013, rp, None, 1); return k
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
for _n, _w, _k in (('wed', 'bride', None), ('object', 'bride', None), ('cancel', 'bride', None), ('wed', 'groom', None), ('object', 'groom', 0)):
    for _i, _b in enumerate([b for b in STORY['nodes'][_n]['beats'] if b.get('who') == _w]):
        if _k in (None, _i): SPECIAL[_b['id']] = (lambda w: lambda b, place: stagecu(b, place, w, True))(_w)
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
        if w in but or not there(w): continue
        x, y, t = place['marks'][w]; p, pf = bystander(w, place, (x, y, t), 'chef', first=dict(SIT)); sh.still.append((p, pf))
def dinelight(): light('AREA', (-.9, -.6, 2.2), (0, 2.1, 1.05), 60, (1, .72, .40), .5); light('AREA', (1.9, .2, 1.3), (.6, 2.1, 1.0), 18, (.9, .42, .16), .4)
@moment('dining', 'dining2')
def _(b, place): sh = Shot(b['len'], place); seated(place, sh); dinelight(); act('chef', [(0, dict(at=(1.75, 2.30, 0), turn=-34, nod=(0, -10, 0), look=(-10, 0, 0), aL=(.12, -.40, .98), pL=FLOOR, hL='grip', aR=(-.24, -.10, .74))), (.6, dict(aL=(.20, -.44, 1.06))), (1.3, dict(aL=(.10, -.38, 1.0))), (2.0, dict(aL=(.24, -.3, 1.0), aR=(-.38, -.24, 1.04), pL=UP, pR=UP, hL='open', hR='open', nod=(4, -16, 6)))], sh, 'smile'); G.camera((-.35, -1.55, 1.70), (.10, 2.0, 1.02), 29, 3, (0, 2, 1.2), 1.5); return sh
def table(b, place):
    """Anyone at the table, saying something."""
    who = b['who']; w = base(who); sh = Shot(length(b), place); m = place['marks'][who if who in place['marks'] else w]; h = 1.07 * U.CAST[w]['tall'] + .22 - (.20 if w != 'chef' else 0)
    if w == 'chef': b['node'] != 'taken' and seated(place, sh); say(b, 'chef', place, m, sh); med = b['shot'] == 'med'; G.camera((.62 if not med else .55, .62 if not med else -.30, h + .02), (1.70, 2.3, h - (.08 if not med else .30)), 48 if not med else 40, 2, (1.7, 2.15, h), -1.5); keylight('dining', m, h, -1, 1.35); return sh
    if b['node'] == 'togo': m = (.55 if w == 'marcus' else -.35, .35, -10 if w == 'marcus' else 24); place['marks'][w] = m; h += .20; say(b, who, place, m, sh); [sh.still.append(bystander('chef', place, place['marks']['chef'], 'dee'))]; G.camera((m[0] - .3, m[1] - 2.35, h), (m[0] + .06, m[1], h - .30), 42, 2.2, (m[0], m[1], h), 1); keylight('dining', m, h, 1, 1.2); return sh
    if b['node'] == 'taken' and b['shot'] != 'tiedup': m = (-.35, .35, 24) if w == 'dee' else (-.62, .42, 28); place['marks'][w] = m; h += .20; say(b, who, place, m, sh); G.camera((m[0] - .22, m[1] - 1.75, h + .02), (m[0] + .05, m[1], h - .12), 50, 2, (m[0], m[1] - .1, h), 1); keylight('dining', m, h, 1, 1.2); return sh
    if b['shot'] == 'tiedup':
        place['trolley'] = Z.trolley((0, 0, 0)); o = (-1.86, -1.10); k = tie(place, sh, o=o); x, y = .16 + o[0], 2.02 + o[1]; place['marks']['chef'] = (1.2, 1.2, 0); say(b, 'toby', place, (x, y, -8), sh, first=dict(k, turn=8)); G.camera((x + .34, y - 1.95, 1.16), (x + .08, y, .94), 42, 2.2, (x, y - .1, 1.05), 1); keylight('dining', (x, y, 0), 1.10, 1, 1.2); return sh
    if b['node'] == 'serve': # on their feet, in front of the table, with the wrong names on
        m = dict(marcus=(.42, .30, -8), dee=(-.34, .42, 14), rosalind=(-.62, .50, 24)).get(w, m); place['marks'][w] = m; h += .20; walk = [(LEAD * .4, dict(walk=4))] if w != 'rosalind' else []
        say(b, who, place, m, sh, extra=walk); sh.still.append(bystander('chef', place, place['marks']['chef'], 'front', mood='menace')); guests(place, [(-1.0, 2.14, 4), (-.05, 2.14, 0), (.92, 2.14, -6)], sh=sh, seed=11, quiet='smile')
        for p, pf in sh.still[-3:]: [pf.S.__getitem__(c_)[0].__setitem__(slice(None), list(v_ if hasattr(v_, '__len__') else (v_,))) for c_, v_ in SIT.items() if c_ in pf.S]; pf.cur = None; pf.step = -1
        G.camera((m[0] - .34, m[1] - 2.35, h + .02), (m[0] + .10, m[1], h - .26), 42, 2.2, (m[0], m[1] - .1, h), 1); keylight('dining', m, h, 1, 1.2); return sh
    if w in ('toby', 'kid'): # standing at the corner of the cloth
        h += .20; say(b, who, place, m, sh); seated(place, sh); s = 1 if w == 'toby' else -1; med = b['shot'] == 'med'; G.camera((m[0] + s * .36, m[1] - (2.35 if med else 1.95), h + .06), (m[0] + s * .05, m[1], h - (.24 if med else .12)), 46, 2, (m[0], m[1] - .15, h), 1.2); keylight('dining', m, h, -s, 1.3); return sh
    f = dict(SIT); ex = [(0, SIT)]
    if b['mood'] == 'bliss' or b['id'] == 'eat2': p = actor(who); give(p, 'spoon', 1, (0, -.01, .02), (10, 0, 0), plumb=True); ex = [(0, SIT), (0, dict(aR=(-.05, -.27, 1.02), pR=LEFT, hR='grip')), (LEAD + .3, dict(aR=(-.14, -.36, .86)))]
    if b['gest'] == 'mic': f = dict(sink=.20, feet=(-.3, 0)); ex = [(0, f)]
    if b['look'] == 'hands': ex = [(0, SIT), (.1, dict(aL=(.12, -.34, .96), aR=(-.12, -.34, .96), pL=UP, pR=UP, hL='open', hR='open'))]
    say(b, who, place, m, sh, first=f, extra=ex, show=('spoon',) if b['mood'] == 'bliss' else ('mic',) if b['gest'] == 'mic' else ()); [seated(place, sh, (w,))]; s = 1 if m[0] < .5 else -1; G.camera((m[0] + s * .30, m[1] - 1.72, h + .05), (m[0] + s * .03, m[1], h - .13), 50, 2, (m[0], m[1] - .15, h), 1.2); keylight('dining', m, h, -s, 1.25); return sh
for _b in BEATS.values():
    if _b['set'] == 'dining' and 'say' in _b: SPECIAL[_b['id']] = table
@moment('spoons', 'spoons2')
def _(b, place):
    sh = Shot(b['len'], place); dinelight(); seated(place, sh, ('dee', 'marcus')); sh.still.append(bystander('chef', place, place['marks']['chef'], 'dee', mood='menace'))
    for w in [q for q in ('dee', 'marcus') if there(q)]: x, y, t = place['marks'][w]; give(actor(w), 'spoon', 1, (0, -.01, .02), (10, 0, 0), plumb=True); act(w, [(0, dict(SIT, at=(x, y, 0), turn=t, hR='grip', pR=LEFT, aR=(-.10, -.40, .84), nod=(-10, 0, 0), look=(0, -14, 0)))] + [(q, d) for i in range(2) for q, d in ((.35 + i * 1.15, dict(aR=(-.05, -.27, 1.02), nod=(-3, 0, 0), look=(0, 0, 0), quiet='O')), (.85 + i * 1.15, dict(aR=(-.10, -.40, .84), nod=(-10, 0, 0), look=(0, -14, 0), quiet='smile', lid=(4, -26, 6))))], sh, 'rest', show=('spoon',), gest=0, seed=5)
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
CREW = dict(deal=('dee', 'vane'), sip=('dee', 'vane'), warn=('dee', 'vane'), aboard=('dee',), valet=('dee', 'rosalind'), drive=('dee', 'rosalind', 'marcus'), block=('dee', 'rosalind', 'marcus'), cure=('dee', 'marcus'), burn=('dee', 'marcus'), open_=('dee', 'marcus'))
FRONT, REAR = (-.42, .78, 3), (.46, 1.98, -3); SEAT = dict(aboard=dict(dee=(.42, .78, -2), marcus=FRONT, halloran=(-.42, 1.98, 3), toby=(.07, 2.06, -2)), valet=dict(dee=FRONT), drive=dict(dee=(.42, .78, -2), rosalind=FRONT, marcus=REAR), block=dict(dee=(.42, .78, -2), rosalind=FRONT, marcus=REAR), **{n: dict(dee=(.42, .78, -2), marcus=FRONT) for n in ('cure', 'burn', 'open_')})
def aboard(n, w): return [x for x in CREW[n] if x != base(w) and x != w and (there(x) or (n, x) == ('block', 'rosalind'))]
@moment('van', 'vancu', 'vankid')
def _(b, place):
    b['set'] = 'van'; sh = Shot(length(b), place); n = b['node']; place['marks'].update(SEAT.get(n, {})); w = b['who']; m = place['marks'][w]; crew = aboard(n, w); crew = ['vanex' if b['id'] == 'sip4' and x == 'vane' else x for x in crew]; drv = m[0] > .2 and m[1] < 1; f = dict(VSIT); moving = n not in ('valet', 'block', 'cure', 'burn')
    if drv: f.update(aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip')
    ex = [(0, {k: v for k, v in f.items() if not (k[0] in 'ap' and b['gest'] not in ('none', 'drive')) and not (k == 'hR' and b['gest'] in ('drink', 'read', 'mic', 'up'))})]; say(b, w, place, m, sh, first=f, extra=ex)
    for q in crew: mm = place['marks'][q]; d = mm[0] > .2 and mm[1] < 1; p, pf = bystander(q, place, mm, w if n in ('valet', 'block') or b['mood'] in ('panic', 'joy') else 'front', first=dict(VSIT, **(dict(aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip') if d else {})), mood='bored' if q == 'vane' else 'gentle' if (n, q) == ('drive', 'rosalind') else 'sad' if (n, q) == ('block', 'rosalind') else 'grim' if n == 'burn' else None); sh.still.append((p, pf))
    h = 1.07 * U.CAST[w]['tall'] + .22 - .18 + (m[3] if len(m) > 3 else 0)
    if b['shot'] == 'van': G.camera((-.12, -1.42, 1.34), (.0, 1.0, 1.10), 36, 2.6, (m[0], m[1] - .15, h), 1)
    elif m[1] > 1.5: G.camera((0, m[1] - (.84 if 'toby' not in crew else 1.02), h + .08), (m[0] * (.97 if 'toby' not in crew else .50), m[1], h - (.05 if 'toby' not in crew else -.02)), 26, 1.9, (m[0], m[1] - .15, h), 1.2) # from between the front seats
    elif U.CAST[w]['tall'] < .95: G.camera((m[0] * .50, m[1] - 1.24, h + .16), (m[0] * .97, m[1], h - .06), 40, 1.9, (m[0], m[1] - .15, h), 1.2) # over the dashboard
    else: G.camera((m[0] * .55 + (.10 if m[0] < 0 else -.10), m[1] - 1.62, h + .04), (m[0] * .96, m[1], h - .06), 50, 1.9, (m[0], m[1] - .15, h), 1.2)
    v = place['van']; sh.full = moving and b['shot'] == 'van'; k = keylight('van', m, h, 1, .8); return sh
@moment('gary')
def _(b, place): b['set'] = 'van'; place['marks'].update(SEAT['valet']); sh = Shot(b['len'], place); sh.still.append(bystander('dee', place, (-.42, .78, 3), 'driver', first=dict(VSIT, lid=(52, -46, 0)), mood='shock')); there('rosalind') and sh.still.append(bystander('rosalind', place, place['marks']['rosalind'], 'driver', first=dict(VSIT), mood='shock')); act('gary', [(0, dict(VSIT, at=(.42, .78, -.62), turn=-2, nod=(-30, 0, 0), look=(0, 0, 0), aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip', lid=(40, -34, 0))), (.7, dict(at=(.42, .78, 0), w=dict(at=5, nod=5))), (1.05, dict(nod=(-2, 0, 0))), (1.45, dict(nod=(-3, -28, 10), look=(-14, 0, 0)))], sh, 'grin', stare=1, pant=.8); G.camera((.02, -1.42, 1.36), (.05, 1.0, 1.10), 36, 2.6, (.3, .7, 1.2), 1); keylight('van', (.42, .78, 0), 1.2, 1, .8); return sh
@moment('garycu')
def _(b, place): b['set'] = 'van'; place['marks'].update(SEAT['valet']); sh = Shot(length(b) + .4, place); m = (.42, .78, -2); say(b, 'gary', place, m, sh, 'front', first=dict(VSIT, aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip'), extra=[(LEAD + cut(b)[2], dict(quiet='grin'))]); there('rosalind') and sh.still.append(bystander('rosalind', place, place['marks']['rosalind'], 'driver', first=dict(VSIT), mood='shock')); G.camera((.16, -.82, 1.28), (.38, .78, 1.12), 48, 1.9, (.42, .62, 1.2), 2); keylight('van', m, 1.2, -1, .8); return sh
# ---------------------------------------------------------------- dawn
LINE = [(.30, .55, 178), (.12, 1.15, 182), (.42, 1.75, 176), (.10, 2.35, 180), (.40, 2.95, 184), (.14, 3.55, 178), (.38, 4.15, 182), (.12, 4.75, 180), (.40, 5.3, 180)]
QUEUE = [(-1.15, 2.55, -86), (-.72, 2.95, -80), (-.30, 3.25, -84), (.12, 3.05, -92), (.55, 3.35, -86), (.98, 3.10, -90), (1.42, 3.4, -88), (1.75, 2.95, -96), (1.65, 2.35, -100), (1.2, 2.2, -90), (.35, 4.35, -120), (-.35, 4.6, -130), (.85, 4.9, -140), (-.75, 4.05, -100), (.1, 5.5, -160), (.6, 5.75, -170), (1.55, 4.3, -110)]
def dawnlight(): light('AREA', (-1.4, -1.6, 2.6), (0, 2.6, 1), 70, (1, .70, .46), .8); light('AREA', (2.4, -.8, 2.2), (.6, 2.6, 1), 40, (.45, .52, .95), .8)
@moment('queue')
def _(b, place): sh = Shot(b['len'], place); dawnlight(); guests(place, QUEUE, sh=None, cases=.75, seed=9); [act(p.who, [(0, dict(at=tuple(p.root.location), turn=math.degrees(p.root.rotation_euler.z), nod=(-5, 0, 5 * (-1) ** i), lid=(24, -26, 6), aL=down['aL'], aR=(-.26, -.02, .60) if 'case' in p.props else down['aR'], pL=RIGHT, pR=LEFT, hR='grip' if 'case' in p.props else 'relaxed')), (.9 + .3 * i, dict(at=(p.root.location.x - .10, p.root.location.y, 0), walk=4, w=dict(at=5))), (1.5 + .3 * i, dict(walk=0))] + ([(3.0, dict(nod=(-3, 40, 8), look=(20, 0, 0), w=dict(nod=4)))] if i % 3 == 0 else []), sh, 'rest', stare=1, pant=.8, seed=i + 1, show=('case',) if 'case' in p.props else ()) for i, p in enumerate([k for k in AC.values() if k.who.startswith('guest2')])]; G.camera((.90, -1.85, 1.95), (.02, 2.9, .92), 28, 3, (.2, 2.8, 1.1), 1.5); return sh
@moment('rundoor')
def _(b, place): sh = Shot(b['len'], place); dawnlight(); guests(place, [q for q in QUEUE if q[0] < -.2 or q[0] > .9][:11], sh=sh, cases=.6, seed=9); [act(w, [(0, dict(down, turn=t, walk=15, aL=(.26, -.26, .86), aR=(-.26, -.26, .86), hL='grip', hR='grip', body=(6, 0, 0)))], sh, 'grit', ride=(lambda x, y0: lambda t_: (x, y0 + 2.35 * t_))(x, y0)) for w, x, y0, t in (('dee', .22, .4, 178), ('rosalind', .58, -.35, 182)) if there(w)]; G.camera((.42, -2.0, 1.45), (.30, 3.2, 1.02), 32, 2.8, (.3, 2.4, 1.1), -2.5); sh.full = True; sh.tick = lambda t: round(t, 2); sh.apply = lambda t: None; return sh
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
# ================================================================ the longer night
ASLEEP = dict(lid=(8, -40, 0))
def shot(b, place, w, m, off, tgt, lens, h=None, side=1, k=1., roll=1., f=2., look=None, **kw):
    """One person speaking, with the camera wherever it is put."""
    sh = Shot(length(b), place); place['marks'][w] = m; say(b, b['who'], place, m, sh, look, **kw); h = h or 1.07 * U.CAST[w]['tall'] + .22 + (m[3] if len(m) > 3 else 0); G.camera((m[0] + off[0], m[1] + off[1], h + off[2]), (m[0] + tgt[0], m[1], h + tgt[1]), lens, f, (m[0], m[1] - .15, h), roll); keylight(b['set'], m, h, side, k); return sh
# ---------------------------------------------------------------- the arm
@moment('armback')
def _(b, place):
    sh = Shot(b['len'], place); place['trolley'].location = (.86, 6.6, 0); p = actor('dennis'); give(p, 'arm', 1, (-.06, -.05, -.05), (0, 70, 90)); act('dennis', [(0, dict(down, at=(.05, 7.4, 0), turn=0, walk=6, w=dict(at=1.35), aL=(.13, -.32, .84), aR=(-.10, -.32, .82), pL=UP, pR=UP, hL='open', hR='open', nod=(-5, 0, 9), look=(0, 0, -5), lid=(32, -28, 8))), (.03, dict(at=(-.02, 1.95, 0))), (2.35, dict(walk=0, w=dict(at=9))), (2.6, dict(aL=(.13, -.42, .92), aR=(-.10, -.42, .90), nod=(-2, 0, 14), quiet='grin'))], sh, 'smile', carry=1, stare=1, show=('arm',))
    G.camera((-.34, -.35, 1.18), (.0, 3.2, 1.06), 34, 2.4, (0, 2.0, 1.2), 2); light('AREA', (-.8, .4, 2.1), (0, 1.9, 1.2), 44, (1, .72, .46), .4); light('AREA', (.8, .6, .7), (0, 1.9, 1.2), 14, (.45, .42, .95), .4); return sh
# ---------------------------------------------------------------- 408
BED = dict(aL=(.13, -.30, .92), aR=(-.13, -.30, .90), pL=FLOOR, pR=FLOOR, hL='relaxed', hR='relaxed')
DADSIT = dict(sink=.24, feet=(-.34, 0))
BOOK = dict(aL=(.115, -.30, .93), aR=(-.115, -.30, .93), pL=IN, pR=IN, hL='relaxed', hR='relaxed', fL=(-.2, 0, .9), fR=(.2, 0, .9))
CLASP = dict(aL=(.03, -.26, 1.00), aR=(-.03, -.27, .98), pL=RIGHT, pR=LEFT, fL=(-.2, 0, .8), fR=(.2, 0, .8))
def hold(who, k, *a, **kw): p = actor(who); give(p, k, 1, *a, plumb=True, **kw); return p
def tableau(place, sh, but=(), kid=True):
    """The family, as it has been since Tuesday."""
    m = place['marks']
    if 'dad' not in but: hold('dad', 'book', (.11, -.05, .05), (-24, 0, 0)); x, y, t = m['dad']; act('dad', [(0, dict(DADSIT, **BOOK, at=(x, y, 0), turn=t - 34, nod=(-13, 0, 3), look=(0, -13, 0)))], sh, 'rest', still=True, stare=1, pant=.8, show=('book',))
    if 'mom' not in but: x, y, t = m['mom']; act('mom', [(0, dict(CLASP, at=(x, y, 0), turn=t + 30, nod=(-2, -8, 7), look=(-4, 0, 0)))], sh, 'smile', still=True, stare=1, pant=.8)
    if 'kid' not in but and kid: x, y, t, z = m['kid']; act('kid', [(0, dict(BED, at=(x, y, z), turn=t, nod=(-1, -8, 0), look=(-10, 0, 0), brow=(4, 6, 0)))], sh, 'rest', still=True)
def bedlight(): light('AREA', (-.9, .9, 2.2), (.7, 2.5, .9), 30, (1, .70, .42), .5); light('AREA', (1.9, .8, 1.7), (.7, 2.6, .9), 15, (.36, .54, 1), .5)
@moment('nursery')
def _(b, place):
    sh = Shot(b['len'], place); m = place['marks']; bedlight(); hold('dad', 'book', (.11, -.05, .05), (-24, 0, 0)); x, y, t = m['dad']; act('dad', [(0, dict(DADSIT, **BOOK, at=(x, y, 0), turn=t - 34, nod=(-13, 0, 3), look=(0, -13, 0)))] + [(.3 + i * .32, dict(quiet=q)) for i, q in enumerate(('A', 'M', 'E', 'O', 'A', 'M', 'E', 'rest'))], sh, 'rest', stare=1, pant=.8, show=('book',))
    x, y, t, z = m['kid']; act('kid', [(0, dict(BED, at=(x, y, z), turn=t, nod=(0, -26, 0), look=(-18, 0, 0), brow=(6, 8, 0))), (1.9, dict(nod=(-2, -6, 0), look=(-10, -2, 0), brow=(10, 6, 0))), (2.9, dict(aR=(-.02, -.28, 1.06), hR='point', pR=RIGHT, fR=(.1, 0, 1.6), quiet='U'))], sh, 'rest'); x, y, t = m['mom']; act('mom', [(0, dict(CLASP, at=(x, y, 0), turn=t, nod=(-10, 10, 4), look=(0, -8, 0))), (2.5, dict(turn=t + 30, nod=(-2, -14, 9), look=(-10, 0, 0), w=dict(nod=4, turn=4), quiet='smile'))], sh, 'smile', stare=1, pant=.7)
    G.camera((-.62, -1.15, 1.55), (.42, 2.55, .92), 30, 3, (.6, 2.5, 1), 1); return sh
def fam(b, place):
    """Anyone speaking in 408, with whoever else is in the room behind them."""
    w = base(b['who']); m = place['marks'][w]; n = b['node']; gone = n == 'snatch'
    if w == 'kid':
        if n == 'club': bedlight()
        sh = shot(b, place, 'kid', m, (-.42, -1.50, .10), (.04, -.10), 46, side=-1, k=1.1, first=dict(BED)); tableau(place, sh, ('kid',)); return sh
    if w == 'dad': sh = shot(b, place, 'dad', (m[0], m[1], m[2] - 40), (.60, -1.62, -.06), (.05, -.30), 46, h=1.07 * 1.07 + .22 - .17, side=1, first=dict(DADSIT)); tableau(place, sh, ('dad',), not gone); return sh
    if w == 'mom': sh = shot(b, place, 'mom', (m[0], m[1], m[2] + 40), (-.55, -1.95 if b['shot'] == 'cu' else -2.5, .02), (-.08, -.14 if b['shot'] == 'cu' else -.30), 48, side=-1, k=1.15); tableau(place, sh, ('mom',), not gone); return sh
    sh = single(b, place, 'med' if b['shot'] == 'med' else 'cu', crowd=False); bedlight(); tableau(place, sh, (), not gone); return sh
for _b in BEATS.values():
    if _b['node'] in ('kid', 'snatch', 'club', 'leavekid') and 'say' in _b and _b['shot'] != 'runkid': SPECIAL[_b['id']] = fam
@moment('grabkid')
def _(b, place):
    sh = Shot(b['len'], place); bedlight(); m = place['marks']; kx, ky, _t, kz = m['kid']; T1, T2 = .62, .95
    def mr(t): # Marcus: in from the front, one swing, and out again past the camera
        if t < T1: u = ez(t / T1); return (-.70 + .95 * u, .10 + 1.35 * u, 168)
        if t < T2: return (.25, 1.45, 168)
        u = min(1, (t - T2) / .42); v = max(0, t - T2 - .25); return (.25 + .55 * v, 1.45 - 2.9 * v, 168 - 160 * ez(u))
    def kr(t):
        x, y, a = mr(t); hx, hy = x + .30 * S(a * D), y - .30 * C(a * D); u = ez((t - T1) / .30); return (kx + (hx - kx) * u, ky + (hy - ky) * u, a * u if t > T2 else 0)
    act('marcus', [(0, dict(down, at=(0, 0, 0), walk=14, aL=(.20, -.40, 1.0), aR=(-.20, -.40, 1.0), hL='open', hR='open', brow=(14, 18, 0), lid=(56, -50, 6))), (T1, dict(walk=0, body=(14, 0, 0), aL=(.13, -.50, .92), aR=(-.13, -.50, .92), pL=RIGHT, pR=LEFT)), (T2, dict(walk=15, body=(-4, 0, 0), aL=(.13, -.36, .92), aR=(-.13, -.36, .92)))], sh, 'grit', ride=mr, carry=1, trem=1); act('kid', [(0, dict(BED, at=(kx, ky, kz))), (T1 - .1, dict(brow=(16, 14, 0), lid=(54, -46, 6), quiet='O', nod=(4, 0, 0))), (T1 + .05, dict(at=(0, 0, .46), w=dict(at=12), aL=(.24, -.24, 1.12), aR=(-.24, -.24, 1.16), hL='open', hR='open', feet=(-.12, .02), quiet='A'))], sh, 'rest', ride=kr, trem=.4); tableau(place, sh, ('kid',)); x, y, t = m['mom']
    sh.still = [q for q in sh.still if q[0].who != 'mom']; act('mom', [(0, dict(CLASP, at=(x, y, 0), turn=t, nod=(-10, 10, 4), look=(0, -8, 0))), (1.15, dict(nod=(0, -34, 0), look=(-24, 0, 0), turn=t + 26, w=dict(nod=7), aL=(.20, -.44, 1.0), hL='claw', quiet='rest', brow=(-2, -16, 0)))], sh, 'smile', stare=1); G.camera((-.38, -1.35, 1.42), (.44, 2.3, .98), 30, 3, (.3, 1.6, 1.1), -2); light('AREA', (-.9, -1.7, 2.1), (.5, .3, 1.1), 26, (1, .72, .46), .5); return sh
@moment('runkid', at='corridor4')
def _(b, place):
    b['set'] = 'corridor4'; sh = Shot(length(b), place); place['trolley'].location = (.88, 8.2, 0); T = sh.T; y = lambda t: 5.6 - 3.3 * t / T; r = lambda t: (-.05 + .03 * S(t * 7), y(t), 3 * S(t * 7)); act('marcus', [(0, dict(at=(0, 0, 0), walk=14, body=(2, 0, 0), aL=(.20, -.42, .84), aR=(.02, -.42, .76), pL=IN, pR=IN, hL='relaxed', hR='relaxed', fL=(-1, 0, 0), fR=(1, 0, 0), brow=(14, 20, 0), lid=(58, -52, 8), nod=(-2, -4, -9), look=(-4, 0, 0)))], sh, 'grit', ride=r, carry=1, trem=1)
    say(b, 'kid', place, (0, 0, 0, .44), sh, 'front', ride=lambda t: (r(t)[0] + .17, y(t) - .28, r(t)[2]), first=dict(at=(0, 0, .44), aL=(.26, -.24, 1.10), aR=(-.24, .10, 1.10), hL='open', hR='open', feet=(-.10, .02), nod=(0, 0, 0), look=(0, 0, 0))); [act(w, [(0, dict(down, turn=t0, walk=14, brow=(12, 16, 0), lid=(52, -46, 4)))], sh, 'grit', ride=(lambda x, d: lambda t: (x, y(t) + d))(x, d)) for w, x, d, t0 in (('dee', .52, .75, -2), ('rosalind', -.62, 1.0, 3))]
    G.camera((.16, -.05, 1.30), (-.03, 3.0, 1.24), 38, 2.4, (0, 2.6, 1.35), -2.5); light('AREA', (-.7, .8, 2.1), (0, 2.6, 1.3), 50, (1, .72, .46), .4); light('AREA', (.8, 1.0, .7), (0, 2.6, 1.3), 14, (.45, .42, .95), .4); sh.full = True; sh.tick = lambda t: round(t, 2); sh.apply = lambda t: None; return sh
@moment('nightlight')
def _(b, place):
    sh = Shot(b['len'], place); bedlight(); m = place['marks']; tableau(place, sh, ('mom', 'kid')); x, y, t, z = m['kid']; act('kid', [(0, dict(BED, at=(x, y, z), turn=t, nod=(-2, -10, 6), look=(-10, 0, 0), aR=(-.20, -.20, 1.16), hR='open', pR=OUT, fR=(0, 0, 1.6))), (.45, dict(aR=(-.27, -.20, 1.16))), (.75, dict(aR=(-.17, -.20, 1.17))), (1.05, dict(aR=(-.27, -.20, 1.16))), (1.4, dict(aR=BED['aR'], fR=(0, 0, 0), pR=FLOOR, nod=(-9, -4, 8), lid=(4, -28, 6)))], sh, 'smile'); act('mom', [(0, dict(down, at=(1.62, 2.52, 0), turn=-40, nod=(-2, -16, 6), look=(-12, 0, 0))), (1.0, dict(turn=160, aR=(-.10, -.44, .98), hR='point', pR=FLOOR, nod=(-10, 0, 0), w=dict(turn=6))), (1.95, dict(turn=-30, nod=(0, -14, 9), look=(-14, 0, 0), aR=down['aR'], w=dict(turn=3)))], sh, 'smile', stare=1, pant=.7)
    G.camera((-.50, -.75, 1.45), (.72, 2.6, .98), 34, 3, (.8, 2.5, 1), 0); warm = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.color[0] > .95]; e = [o.data.energy for o in warm]; gl = place['moon'].data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; g0 = gl.default_value; sh.full = True; sh.tick = lambda t: 1. if t < 1.62 else .10
    def ap(k): lights_on(warm, e, k); gl.default_value = g0 * k * k
    sh.apply = ap; return sh
@moment('storytime', at='nursery')
def _(b, place):
    b['set'] = 'nursery'; m = place['marks']; sh = shot(b, place, 'kid', m['kid'], (-.30, -2.05, .16), (.02, -.24), 40, side=-1, k=1.0, first={}); bedlight(); act('dad', [(0, dict(DADSIT, at=(m['dad'][0], m['dad'][1], 0), turn=m['dad'][2] - 16, nod=(-4, 22, 8), look=(16, 0, 0), aL=(.12, -.34, .72), aR=(-.12, -.34, .72), pL=FLOOR, pR=FLOOR))], sh, 'smile', still=True, stare=1, pant=.7); act('mom', [(0, dict(CLASP, at=(1.62, 2.46, 0), turn=-50, nod=(-8, -14, 9), look=(-14, -6, 0)))], sh, 'smile', still=True, stare=1, pant=.7); return sh
@moment('ask_kid')
def _(b, place):
    sh = Shot(ALEN, place); bedlight(); tableau(place, sh, ('kid',)); x, y, t, z = place['marks']['kid']; act('kid', [(0, dict(BED, at=(x, y, z), turn=t - 6, nod=(-3, -4, 6), look=(-6, 2, 0), brow=(8, 14, 0))), (1.0, dict(nod=(-3, -30, 2), look=(-18, 0, 0))), (2.0, dict(nod=(-3, -4, -5), look=(-6, 2, 0), aL=(.08, -.29, .96)))], sh, 'rest'); G.camera((-.10, .10, 1.36), (.36, 2.6, 1.06), 34, 2.4, (x, y - .1, 1.1), 1); return sh
# ---------------------------------------------------------------- the arm, and how to get downstairs
@moment('ask_arm')
def _(b, place):
    sh = Shot(ALEN, place); place['trolley'].location = (.86, 6.6, 0); p = actor('dennis'); give(p, 'arm', 1, (-.06, -.05, -.05), (0, 70, 90)); act('dennis', [(0, dict(at=(.32, 1.75, 0), turn=-10, nod=(-5, -4, 9), look=(-6, 3, -5), brow=(12, 24, 0), lid=(36, -30, 12), aL=(.13, -.34, .86), aR=(-.10, -.34, .84), pL=UP, pR=UP, hL='open', hR='open')), (1.1, dict(aL=(.13, -.42, .92), aR=(-.10, -.42, .90), nod=(-6, 6, -6), look=(4, 3, -5))), (2.1, dict(aL=(.13, -.34, .86), aR=(-.10, -.34, .84), nod=(-9, -4, 6)))], sh, 'smile', stare=1, show=('arm',)); G.camera((-.28, -.45, 1.30), (-.04, 1.75, 1.12), 38, 2, (.3, 1.6, 1.3), 1); keylight('corridor4', (.32, 1.75, -10), 1.36, -1, 1.1); return sh
@moment('ask_down')
def _(b, place):
    sh = Shot(ALEN, place); place['trolley'].location = (.86, 6.6, 0); act('dee', [(0, dict(down, at=(.34, 1.70, 0), turn=-12, nod=(0, -8, 4), look=(-8, 0, 0), aL=(.05, -.25, .98), pL=IN)), (1.0, dict(nod=(0, 26, 2), look=(18, 0, 0))), (2.0, dict(nod=(-2, -14, 5), look=(-14, 0, 0), brow=(6, 12, 0)))], sh, 'rest'); act('marcus', [(0, dict(down, at=(.86, 2.15, 0), turn=-24, nod=(0, -6, 0), look=(-12, 0, 0), aL=(.09, -.28, .98), aR=(-.08, -.29, .95), pL=IN, pR=IN, hL='claw', hR='claw', brow=(12, 18, 0)))], sh, 'grit', trem=.8); act('rosalind', [(0, dict(down, at=(-.06, 2.30, 0), turn=6, nod=(3, 0, 5), look=(6, 0, 0), aL=(.08, -.24, .84), pL=IN))], sh, 'smile'); G.camera((-.22, -.55, 1.38), (.02, 1.9, 1.16), 36, 2.4, (.3, 1.7, 1.3), 1); keylight('corridor4', (.34, 1.70, -12), 1.3, -1, 1.2); return sh
# ---------------------------------------------------------------- the laundry
def puffs(at, n=5, seed=1, r=.05):
    """Steam, which in here is curls of white wool."""
    g = random.Random(seed); w = K.wool((.93, .93, .90), 1.6); q = [(U.locks('steam', [U.corkscrew(V((0, 0, 0)), V((g.uniform(-.2, .2), 0, 1)), g.uniform(.16, .26), r * g.uniform(.45, .8), g.uniform(1.6, 2.4), g.uniform(0, 6))], .0085, w, None, .15), i / n, g.uniform(-.09, .09), g.uniform(-.04, .04)) for i in range(n)]
    def ap(t):
        for o, ph, dx, dy in q: u = (t * .55 + ph) % 1; o.location = (at[0] + dx * (1 + u), at[1] + dy, at[2] + u * .30); k = max(.001, S(u * 3.14)) ** .6; o.scale = (k, k, k); o.rotation_euler.z = u * 3
    return [o for o, *_ in q], ap
@moment('chute', 'chute2', at='laundry')
def _(b, place):
    sh = Shot(b['len'], place); fl = place['flap']; place['cart'].location = (1.9, 3.0, 0); light('AREA', (-.4, .2, 2.2), (-2.1, 2.4, .8), 60, (1, .82, .6), .5); light('AREA', (-.6, 3.6, 1.4), (-2.2, 2.6, 1), 14, (.36, .85, .62), .5)
    def fly(t0, land, z1): # out of the wall, over the edge, into the washing
        def r(t): u = max(0, min(1, (t - t0) / .50)); return (-3.0 + (land[0] + 3.0) * u, 2.55 + (land[1] - 2.55) * u)
        return r
    def slide(w, t0, land, q0, q1, face): z = lambda u: 1.25 + .1 * u - 1.1 * u * u; act(w, [(0, dict(at=(0, 0, 1.30), turn=90, tip=-74, gone=True, aL=(.40, -.2, 1.35), aR=(-.40, -.2, 1.35), hL='open', hR='open', feet=(-.05, .04), brow=(16, 14, 0), lid=(56, -46, 0))), (t0, dict(gone=False)), (t0 + .10, dict(at=(0, 0, .75), w=dict(at=9, tip=7))), (t0 + .34, dict(at=(0, 0, .20), tip=-38, quiet=q1)), (t0 + .62, dict(turn=face, tip=-14, sink=.34, feet=(-.42, .10), aL=(.30, -.18, .74), aR=(-.30, -.18, .74), w=dict(turn=5)))], sh, q0, ride=fly(t0, land, z)); return t0
    slide('rosalind', .35, (-1.75, 2.10), 'grin', 'grin', 24); there('marcus') and slide('marcus', 2.10, (-2.05, 2.62), 'scream', 'grit', 40); act('dee', [(0, dict(down, at=(-1.02, 1.72, 0), turn=-30, nod=(-4, -20, 0), look=(-20, 0, 0), aL=(.12, -.26, .84), pL=IN)), (.55, dict(w=dict(at=8), at=(-.82, 1.58, 0), aL=(.24, -.3, 1.1), hL='open', brow=(12, 8, 0))), (2.2, dict(at=(-.62, 1.45, 0), aR=(-.2, -.3, 1.1), hR='open'))], sh, 'rest'); G.camera((-.30, -1.15, 1.52), (-1.72, 2.45, .92), 31, 3, (-1.7, 2.2, .9), -2); sh.movers = [fl]; sh.tick = lambda t: round(-8 - 70 * max(ez((t - .25) / .12) * (1 - ez((t - 1.0) / .5)), ez((t - 2.0) / .12) * (1 - ez((t - 2.9) / .5))), 1); sh.apply = lambda a: setattr(fl.rotation_euler, 'y', a * D); return sh
def ironing(place, sh, T, stop=None, look=True):
    """Him, his table, and nineteen years of the same movement."""
    ir = place['iron']; path = lambda t: (.20 + .20 * S(t * 3.1), 2.32 + .05 * C(t * 3.1)); x, y, t0 = place['marks']['presser']; e = stop if stop is not None else T + 9; k = [(0, dict(at=(x, y, 0), turn=t0, nod=(-15, 0, 0), look=(0, -13, 0), body=(8, 0, 0), aL=(.20, -.42, .97), pL=FLOOR, hL='flat', fL=(0, -1, .2), hR='grip', pR=LEFT))]; i = 0.
    while i < min(T, e): px, py = path(i); k.append((max(.001, i - .08), dict(aR=(px - x, py - y + .02, 1.06), body=(8, 4 * S(i * 3.1), 0)))); i += .16
    if stop is not None and look: k += [(e, dict(body=(2, 0, 0), nod=(-15, 0, 0))), (e + .5, dict(nod=(-2, 0, 0), look=(0, -8, 0), w=dict(nod=4))), (e + .95, dict(look=(0, 2, 0), lid=(34, -30, 6), brow=(6, 2, 0)))]
    act('presser', k, sh, 'rest', stare=1, pant=1.0); ps, ap = puffs((.52, 2.36, .84), 5, 3, .05); sh.movers = [ir] + ps; sh.tick = lambda t: round(t, 2)
    def go(t): px, py = path(min(t, e)); ir.location = (px, py, .815); ap(t)
    sh.apply = go; return sh
@moment('presser')
def _(b, place): sh = Shot(b['len'], place); ironing(place, sh, b['len'], 1.35); G.camera((.62, -.62, 1.46), (.10, 2.7, 1.02), 38, 2.4, (.18, 2.7, 1.15), -1); keylight('laundry', place['marks']['presser'], 1.16, 1, 1.35); return sh
def pressing(b, place):
    """The presser says something, from behind his table."""
    m = place['marks']['presser']; med = b['shot'] == 'med'; first = dict(aL=(.24, -.46, .97), pL=FLOOR, hL='flat', fL=(0, -1, .2)) if b['gest'] == 'none' else {}
    if b['node'] == 'towels': first = {}
    sh = shot(b, place, 'presser', m, (.40, -2.35 if med else -1.72, .16), (.0, -.24 if med else -.11), 44 if med else 52, side=1, k=1.3, first=first, look='front' if b['look'] == 'down' else None, extra=[(LEAD - .1, dict(nod=(-14, 0, 6), look=(0, -12, 0)))] if b['look'] == 'down' else ())
    if b['id'] == 'dayoff5': ir = place['iron']; ir.location = (.52, 2.36, .815 + .11); ir.rotation_euler = (82 * D, 0, 10 * D); return sh # he has just stood it on its end, and it stays there, cold
    ps, ap = puffs((.62, 2.4, .85), 4, 5, .045); sh.movers = ps; sh.tick = lambda t: round(t, 2); sh.apply = ap; return sh
for _b in BEATS.values():
    if _b['set'] == 'laundry' and _b.get('who') == 'presser': SPECIAL[_b['id']] = pressing
@moment('irondown')
def _(b, place):
    sh = Shot(b['len'], place); ir = place['iron']; x, y, t0 = place['marks']['presser']; act('presser', [(0, dict(at=(x, y, 0), turn=t0, nod=(-12, 0, 0), look=(0, -12, 0), body=(6, 0, 0), aR=(.12, -.50, 1.06), hR='grip', pR=LEFT, aL=(.24, -.46, .97), hL='flat', pL=FLOOR, fL=(0, -1, .2), brow=(8, 18, 0))), (.45, dict(aR=(.34, -.48, 1.10))), (.95, dict(aR=(.34, -.40, 1.12), hR='open')), (1.35, dict(aR=(-.10, -.34, .96), aL=(.10, -.34, .96), pL=UP, pR=UP, hL='open', nod=(-16, 0, 8), body=(0, 0, 0), look=(0, -14, 0)))], sh, 'sad'); G.camera((-.28, .52, 1.42), (.24, 2.6, .98), 42, 2.2, (.25, 2.5, 1), 1); keylight('laundry', (x, y, 0), 1.16, -1, 1.25); sh.movers = [ir]; sh.tick = lambda t: round(ez((t - .3) / .5), 2)
    def ap(u): ir.location = (.28 + .24 * u, 2.34 + .02 * u, .815 + .10 * S(u * 3.14) + .11 * u); ir.rotation_euler = (82 * u * D, 0, (24 - 14 * u) * D)
    sh.apply = ap; return sh
def incart(place, sh, x, y, turn, but=None, peep=0):
    """Three people who are, for the moment, towels."""
    out = []
    for i, (w, dx, dz, t) in enumerate((('rosalind', -.32, -.50, 10), ('dee', .02, -.62, -4), ('marcus', .33, -.66, -10))):
        if w == but: continue
        a = turn * D; act(w, [(0, dict(at=(x + dx * C(a), y + dx * S(a), dz), turn=t + turn, aL=(.10, -.16, .90), aR=(-.10, -.16, .90), pL=IN, pR=IN, nod=(-3, 6 * (i - 1), 0), look=(0, 0, 0), lid=(54, -46, 2) if w != 'rosalind' else (34, -34, 6), brow=(12, 14, 0) if w != 'rosalind' else (6, 0, 8)))], sh, 'grit' if w == 'marcus' else 'smile' if w == 'rosalind' else 'rest', still=True); out.append(w)
    return out
def towels(x, y, z, turn, n=16, seed=2, clear=None):
    g = random.Random(seed); cols = [K.cloth('terry_cloth', c, .22, .8, grey=.6) for c in ((.95, .92, .84), (.88, .84, .76), (.72, .88, .84))]; a = turn * D; out = []
    for i in range(n): dx, dy = g.uniform(-.40, .40), g.uniform(-.22, -.05) if i % 2 else g.uniform(.08, .22); out.append(box((x + dx * C(a) - dy * S(a), y + dx * S(a) + dy * C(a), z + g.uniform(-.02, .10)), (.34, .24, .07), g.choice(cols), (g.uniform(-16, 16), g.uniform(-16, 16), g.uniform(0, 180)), .028))
    return out
@moment('basket')
def _(b, place):
    sh = Shot(b['len'], place); ct = place['cart']; ct.rotation_euler.z = 0; tw = towels(0, 0, .80, 0, 20); hat = [box((dx, -.05, z), (.30, .30, .06), K.cloth('terry_cloth', c, .22, .8, grey=.6), (0, 6, 8), .028) for dx, z, c in ((-.32, 1.02, (.72, .88, .84)), (.02, 1.02, (.95, .92, .84)), (.33, 1.05, (.88, .84, .76)))]; x = lambda t: 1.75 - 1.15 * t; Y = 1.25; ride = lambda dx, d: lambda t: (x(t) + dx, Y + d)
    for w, dx, dz, h_ in (('rosalind', -.32, -.06, 0), ('dee', -.02, -.16, 1), ('marcus', .25, -.20, 2)): act(w, [(0, dict(at=(0, 0, dz - .22), turn=0, nod=(-2, 0, 0), look=(-14, 0, 0), aL=(.10, -.12, .80), aR=(-.10, -.12, .80), lid=(50, -44, 4), brow=(10, 12, 0))), (.7 + .25 * h_, dict(at=(0, 0, dz - .04), look=(14, 0, 0))), (1.9, dict(at=(0, 0, dz - .24), look=(0, 0, 0)))], sh, 'grit' if w == 'marcus' else 'rest', ride=ride(dx, 0), gest=0)
    act('presser', [(0, dict(at=(0, 0, 0), turn=-84, walk=4.4, body=(10, 0, 0), nod=(4, 0, 0), aL=(.16, -.44, .98), aR=(-.16, -.44, .98), hL='grip', hR='grip', pL=FLOOR, pR=FLOOR))], sh, 'smile', ride=ride(.98, 0), carry=1, stare=1); G.camera((-.15, -2.35, 1.30), (-.05, 1.6, .92), 31, 3, (0, 1.2, .9), 1); light('AREA', (-1.0, -1.0, 2.2), (0, 1.3, .9), 62, (1, .82, .60), .6); light('AREA', (1.8, -.6, 1.4), (0, 1.3, .9), 20, (.36, .85, .62), .6); rest = [(o, V(o.location)) for o in tw + hat]; sh.movers = [ct] + tw + hat; sh.tick = lambda t: round(t, 2)
    def ap(t):
        X = x(t); ct.location = (X, Y, .006 * (int(t * 6) % 2)); pk = lambda i: max(0, S(max(0, min(1, (t - .55 - .25 * i) / 1.4)) * 3.14)) * .16
        for j, (o, v) in enumerate(rest): i = j - len(tw); o.location = (X + v.x, Y + v.y, v.z + (pk(i) if i >= 0 else 0) + (-.05 if i >= 0 else 0))
    sh.apply = ap; return sh
@moment('incart', at='laundry')
def _(b, place):
    w = b['who']; ct = place['cart']; ct.location = (0, 1.4, 0); ct.rotation_euler.z = 0; dx, dz = dict(marcus=(.20, -.27), rosalind=(-.16, -.08))[w]; o, oz = (('rosalind', 'marcus')[w == 'rosalind']), (-.10, -.32)[w == 'rosalind']; ox = -.26 if w == 'marcus' else .28; sh = Shot(length(b), place); m = (dx, 1.36, -2, dz); place['marks'][w] = m; place['marks'][o] = (ox, 1.46, 0, oz); say(b, w, place, m, sh, b['look'], first=dict(aL=(.15, -.25, (.90 - dz) / U.CAST[w]['tall']), aR=(-.15, -.25, (.90 - dz) / U.CAST[w]['tall']), pL=FLOOR, pR=FLOOR, hL='claw', hR='claw')); act(o, [(0, dict(at=(ox, 1.46, oz), turn=0, nod=(-2, 12 if ox < 0 else -12, 4), look=(10 if ox < 0 else -10, 0, 0), aL=(.15, .02, .60), aR=(-.15, .02, .60), hL='relaxed', hR='relaxed', lid=(52, -44, 4) if o == 'marcus' else (34, -34, 6), brow=(12, 16, 0) if o == 'marcus' else (6, 0, 8)))], sh, 'grit' if o == 'marcus' else 'smile', still=True); towels(0, 1.4, .82, 0, 22, 4); h = 1.07 * U.CAST[w]['tall'] + .22 + dz; box((dx + .02, 1.40, h + .19), (.32, .30, .06), K.cloth('terry_cloth', (.72, .88, .84), .22, .8, grey=.6), (0, -7, 10), .028); box((ox, 1.48, 1.07 * U.CAST[o]['tall'] + .22 + oz + .18), (.30, .30, .06), K.cloth('terry_cloth', (.95, .92, .84), .22, .8, grey=.6), (0, 8, -10), .028); G.camera((dx - .18, -.55, h + .10), (dx * .7, 1.4, h - .10), 44, 2, (dx, 1.25, h), 1.5); keylight('laundry', m, h, -1, 1.2); return sh
@moment('ask_laundry')
def _(b, place): sh = Shot(ALEN, place); x, y, t0 = place['marks']['presser']; act('presser', [(0, dict(at=(x + .24, y, 0), turn=-8, nod=(-3, -4, 6), look=(-6, 2, 0), aR=(-.16, -.40, 1.16), hR='grip', pR=LEFT, aL=(.24, -.46, .97), hL='flat', pL=FLOOR, fL=(0, -1, .2), lid=(26, -28, 10))), (1.1, dict(aR=(-.13, -.44, 1.20), nod=(-4, 6, -5), look=(4, 2, 0))), (2.1, dict(aR=(-.17, -.40, 1.15), nod=(-3, -6, 5)))], sh, 'rest', stare=1, pant=1.2); p = sh.cast[-1][0]; ir = place['iron']; ps, ap = puffs((.10, 2.40, .98), 5, 7, .05); G.camera((-.22, .30, 1.36), (.02, 2.7, 1.08), 38, 2.2, (.4, 2.6, 1.15), 1); keylight('laundry', (x + .24, y, -8), 1.16, -1, 1.35); return iron_in_hand(sh, p, ir, ps, ap)
def iron_in_hand(sh, p, ir, ps, ap):
    sh.movers = [ir] + ps; sh.tick = lambda t: round(t % 1.8182, 2)
    def go(t): bpy.context.view_layer.update(); g = p.limbs[1]['grip'].matrix_world.translation; ir.location = g + V((0, -.075, -.135)); ir.rotation_euler = (12 * D, 0, -6 * D); ap(t)
    sh.apply = go; return sh
# ---------------------------------------------------------------- Vane's suite
@moment('pent')
def _(b, place):
    sh = Shot(b['len'], place); act('dee', [(0, dict(down, at=(2.36, 1.55, 0), turn=182, walk=7, w=dict(at=2.2))), (.03, dict(at=(2.52, 3.92, 0))), (1.45, dict(walk=0, aR=(.16, -.36, 1.30), hR='open', pR=OUT, fR=(0, -.3, .8), nod=(4, 0, 0))), (2.35, dict(turn=334, aR=down['aR'], hR='relaxed', w=dict(turn=6), nod=(-3, -14, 0), look=(-14, 0, 0), brow=(10, 18, 0))), (2.9, dict(aL=(.34, -.26, .96), pL=UP, hL='open'))], sh, 'sad'); act('rosalind', [(0, dict(down, at=(-.62, 1.55, 0), turn=20, nod=(6, -20, 0), look=(-10, 6, 0), walk=3.5, w=dict(at=2.6))), (.05, dict(at=(-.80, 2.0, 0))), (1.0, dict(walk=0, nod=(8, 24, 6), look=(16, 4, 0), aL=(.36, -.24, 1.0), hL='open', pL=UP, w=dict(nod=4))), (2.4, dict(nod=(2, 6, 8), look=(8, 0, 0), aL=(.10, -.24, .86)))], sh, 'smile'); act('marcus', [(0, dict(down, at=(-.05, 3.72, 0), turn=186, nod=(4, 20, 0), look=(12, 0, 0), aL=(.09, -.28, .98), aR=(-.08, -.29, .95), pL=IN, pR=IN)), (1.3, dict(nod=(6, -26, 0), look=(-14, 0, 0), w=dict(nod=4)))], sh, 'rest'); light('AREA', (2.2, 2.9, 2.5), (2.55, 4.1, 1.2), 26, (1, .74, .46), .4); G.camera((-.42, -2.05, 1.72), (.45, 2.9, 1.18), 26, 3, (.6, 2.8, 1.2), 1); light('AREA', (-.4, -.4, 2.8), (.2, 2.2, .9), 60, (1, .76, .48), .8); return sh
def calling(place, m, sh, b=None, **kw):
    place['handset'].children and [o.__setattr__('hide_render', True) for o in place['handset'].children]; p = actor('dee'); give(p, 'redphone', 1); return dict(aR=(-.205, -.075, 1.175), hR='grip', pR=LEFT, fR=(-.28, .30, 1.4), eR=(-.6, -.05, .85), aL=(.10, -.24, .90), pL=IN)
@moment('phonecu', at='penthouse')
def _(b, place):
    b['set'] = 'penthouse'; m = (.10, 2.10, 6); sh = Shot(length(b), place); f = calling(place, m, sh); me = b['who'] == 'dee'; T = sh.T; h = 1.29; lines = dict(pent7=('hopeful', 6), truth2=('scared', 7), truth3=('worried', 6), truth5=('sad', 5), lie2=('worried', 6), lie4=('shock', 6)); mood = b['mood'] if me else lines.get(b['id'], ('worried', 6))[0]
    if me: say(b, 'dee', place, m, sh, 'front', gest='none', first=f, show=('redphone',), extra=[(LEAD + .1, dict(aL=(.06, -.30, .96), hL='relaxed'))])
    else: # she listens
        br, ld, hd, q, g, tr, pa = M[mood]; L0 = U.CAST['dee']['lids']; act('dee', [(0, dict(f, at=(m[0], m[1], 0), turn=m[2], nod=(-2, 8, -5), look=(8, 0, 0), brow=br, lid=(L0[0] + ld[0], L0[1] + ld[1], L0[2] + ld[2]))), (T * .35, dict(nod=(-6, -6, -5), look=(-8, -4, 0))), (T * .62, dict(nod=(1, -4, -3), look=(-2, 2, 0), brow=(br[0] + 5, br[1] + 3, 0))), (T * .82, dict(nod=(-3, 4, -6)))], sh, q, trem=tr, pant=pa, show=('redphone',))
    sh.still.append(bystander('rosalind', place, (-.66, 2.9, 24), 'dee')); G.camera((m[0] + (.36 if me else .30), m[1] - 1.66, h - .01), (m[0] - .06, m[1], h - .09), 50, 1.9, (m[0], m[1] - .15, h), 1); keylight('penthouse', m, h, 1, 1.05); return sh
@moment('hangup')
def _(b, place):
    sh = Shot(b['len'], place); m = (.34, 2.62, 34); hs = place['handset']; at = V(hs.location); act('dee', [(0, dict(down, at=(m[0], m[1], 0), turn=m[2], nod=(-10, 20, 0), look=(10, -10, 0), aL=(.20, -.42, 1.22), hL='grip', pL=FLOOR, body=(8, 0, 0), brow=(-2, -12, 0))), (.38, dict(aL=(.16, -.42, .98), w=dict(aL=24), body=(12, 0, 0))), (.95, dict(aL=(.13, -.36, 1.02), hL='open', body=(0, 0, 0), brow=(12, 20, 0), nod=(-8, 14, 0)))], sh, 'grit'); G.camera((.95, .35, 1.32), (.55, 2.5, 1.02), 44, 2, (.6, 2.45, 1.0), -1.5); keylight('penthouse', m, 1.25, 1, 1.0); sh.movers = [hs]; sh.tick = lambda t: round(ez((t - .30) / .16), 2); sh.apply = lambda u: (setattr(hs, 'location', at + V((-.03, 0, .22 * (1 - u)))), setattr(hs.rotation_euler, 'y', 26 * (1 - u) * D)); return sh
@moment('ask_pent')
def _(b, place): sh = Shot(ALEN, place); m = (.36, 2.02, -10); f = calling(place, m, sh); act('dee', [(0, dict(f, at=(m[0], m[1], 0), turn=m[2], nod=(-3, -4, -5), look=(-8, 0, 0), brow=(9, 18, 0), aL=(-.02, -.28, 1.06), hL='flat', pL=IN, fL=(-.8, 0, .4))), (1.0, dict(nod=(-6, 18, -2), look=(18, 0, 0))), (2.0, dict(nod=(-2, -10, -6), look=(-12, 2, 0)))], sh, 'rest', trem=.4, show=('redphone',)); sh.still.append(bystander('rosalind', place, (-.42, 2.75, 14), 'dee')); G.camera((-.28, .05, 1.34), (.06, 2.05, 1.14), 38, 2, (m[0], m[1] - .15, 1.29), 1); keylight('penthouse', m, 1.29, -1, 1.1); return sh
# ---------------------------------------------------------------- dinner, reconsidered
@moment('pinch')
def _(b, place):
    sh = Shot(b['len'], place); dinelight(); seated(place, sh); sc = V((1.32, 1.12, .755)); lathe(tuple(sc), [(0, 0), (.040, 0), (.052, .03), (.046, .034), (.038, .012), (0, .012)], K.glass((.8, .95, 1), .03)); cyl(tuple(sc + V((0, 0, .022))), .043, .016, K.paint((.96, .96, .94), .8, 0)); sh.still.append(bystander('toby', place, (1.02, 2.72, 10), 'chef', mood='scared')); salt = K.paint((1, 1, 1), .6, 0); g = random.Random(2); gr = [(ball((0, 0, -5), .0065, salt), g.uniform(0, .5), g.uniform(-.03, .03), g.uniform(-.03, .03)) for _ in range(34)]
    act('chef', [(0, dict(at=(1.86, 2.10, 0), turn=-24, nod=(-10, -8, 0), look=(-4, -12, 0), aR=(-.30, -.42, 1.06), hR='claw', pR=FLOOR, aL=(.24, -.24, .90), pL=FLOOR, brow=(6, 6, 0))), (.55, dict(aR=(-.16, -.44, 1.18))), (1.25, dict(aR=(-.13, -.44, 1.20))), (1.75, dict(aR=(-.24, -.30, 1.0), nod=(-4, 0, 0))), (2.05, dict(brow=(18, 14, 0), lid=(62, -50, 0), quiet='O', nod=(6, 0, 0), look=(0, 0, 0)))], sh, 'rest', stare=1, pant=1.4); G.camera((.62, -.62, 1.36), (1.60, 1.9, 1.12), 40, 2.2, (1.62, 1.5, 1.05), -1); keylight('dining', (1.8, 2.05, -24), 1.4, -1, 1.2); sh.movers = [o for o, *_ in gr]; sh.tick = lambda t: round(t, 2)
    def ap(t):
        for o, d, x, y in gr: u = t - .62 - d; o.location = (1.62 + x, 1.40 + y, 1.34 - 2.2 * u * u - .1 * u) if 0 < u < .36 else (0, 0, -5)
    sh.apply = ap; return sh
# ---------------------------------------------------------------- the road
@moment('ask_deal', at='van')
def _(b, place):
    b['set'] = 'van'; sh = Shot(ALEN, place); hold('vane', 'bottle', (0, -.01, .02)); act('vane', [(0, dict(VSIT, at=(.42, .78, 0), turn=-2, nod=(0, -10, 5), look=(-14, 0, 0), aL=(.14, -.52, .80), hL='grip', aR=(-.17, -.36, 1.02), hR='grip', pR=LEFT)), (1.1, dict(aR=(-.12, -.33, 1.06), nod=(2, 4, -3), look=(2, 0, 0))), (2.1, dict(aR=(-.18, -.36, 1.01), nod=(0, -12, 5), look=(-16, 0, 0)))], sh, 'smile', show=('bottle',)); act('dee', [(0, dict(VSIT, at=(-.42, .78, 0), turn=3, nod=(-2, 26, 0), look=(18, -4, 0), brow=(9, 16, 0), lid=(34, -36, 0))), (1.5, dict(nod=(-2, 10, 0), look=(26, -4, 0)))], sh, 'grit', trem=.5); G.camera((-.05, -1.38, 1.36), (-.04, 1.0, 1.10), 37, 2.4, (.3, .65, 1.2), 1); keylight('van', (.42, .78, -2), 1.25, -1, .9); return sh
@moment('roofrack', at='vanout')
def _(b, place):
    b['set'] = 'vanout'; sh = Shot(b['len'], place); rooftop(place, sh); act('dennis', [(0, dict(DSIT, turn=6, nod=(4, -30, 6), look=(-16, 0, 0), lid=(46, -36, 6), brow=(12, 6, 0))), (1.1, dict(nod=(4, 24, 0), look=(12, 0, 0), w=dict(nod=5))), (2.0, dict(nod=(6, -6, 10), look=(-4, 0, 0), aR=(-.30, -.10, 1.36), hR='open', pR=OUT, fR=(0, 0, 1.6), w=dict(aR=14)))], sh, 'grin', stare=1); [act(w, [(0, dict(VSIT, at=(x, y, 0), turn=t, nod=(-1, 0, 0), look=(0, 0, 0), **(dict(aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip') if w == 'dee' else {})))], sh, q, still=True) for w, x, y, t, q in (('dee', .42, .78, -2, 'rest'), ('marcus', -.42, .78, 3, 'smile'), ('rosalind', -.42, 1.98, 3, 'smile'), ('toby', .46, 1.98, -3, 'smile'))]; G.camera((1.55, -4.75, 2.25), (.02, .5, 1.86), 34, 5, (0, .4, 1.8), 1.5); return sh
DSIT = dict(at=(-.05, .95, 1.94), sink=.50, feet=(-.36, .06), aL=(.20, -.30, .70), aR=(-.30, -.12, .52), pL=FLOOR, pR=FLOOR, hL='flat', hR='flat')
def rooftop(place, sh):
    """Dennis's idea of a good seat: on top, with the luggage."""
    [L.case((x, y, z), r, c, s) for x, y, z, r, c, s in ((-.55, 1.35, 2.31, 14, (.55, .30, .16), (.52, .20, .34)), (.52, 1.30, 2.27, -20, (.10, .20, .17), (.46, .18, .30)), (.05, 1.95, 2.37, 4, (.40, .08, .07), (.62, .22, .40)), (-.62, .72, 2.19, 82, (.62, .46, .26), (.40, .18, .22)))]; light('AREA', (-1.6, -2.4, 3.2), (0, .8, 2.0), 60, (1, .74, .52), .8); light('AREA', (2.2, -.6, 2.9), (0, .9, 2.2), 36, (.45, .55, 1), .8)
@moment('rooftop', at='vanout')
def _(b, place): b['set'] = 'vanout'; sh = Shot(length(b), place); rooftop(place, sh); f = dict(DSIT); at = f.pop('at'); m = (at[0], at[1], 4, at[2] - .50); say(b, 'dennis', place, m, sh, 'front', first=dict(f, at=at, lid=(46, -36, 6)), extra=[(LEAD, dict(aR=(-.40, -.28, 1.0), hR='open', pR=UP)), (LEAD + cut(b)[2], dict(quiet='grin'))]); h = 1.07 * 1.08 + .22 + 1.94 - .50; G.camera((.55, -1.35, h - .02), (-.04, .95, h - .20), 42, 2.4, (0, .8, h), -2); return sh
@moment('behind', at='car')
def _(b, place):
    b['set'] = 'car'; sh = Shot(b['len'], place); L.rabbit((.02, -.34, .945), .62, 6); act('dad', [(0, dict(VSIT, at=(.42, .78, 0), turn=-2, aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip', nod=(-2, 0, 0), look=(0, 0, 0), lid=(38, -32, 0))), (2.2, dict(nod=(-2, 0, 12), w=dict(nod=4)))], sh, 'smile', stare=1, pant=.7); act('mom', [(0, dict(VSIT, **CLASP | dict(aL=(.04, -.30, .86), aR=(-.04, -.31, .84)), at=(-.42, .78, 0), turn=3, nod=(-2, 0, 0), look=(0, 0, 0), lid=(48, -38, 0))), (1.4, dict(aR=(-.24, -.26, 1.18), hR='open', pR=OUT, fR=(0, 0, 1.6))), (1.75, dict(aR=(-.32, -.26, 1.18))), (2.1, dict(aR=(-.22, -.26, 1.18))), (2.45, dict(aR=(-.32, -.26, 1.18)))], sh, 'grin', stare=1, pant=.7); G.camera((-.62, -4.35, 1.52), (.0, .2, 1.10), 46, 4, (0, .6, 1.2), 1); light('AREA', (0, -.32, 1.0), (0, .8, 1.25), 7, (.55, .85, 1), .9, size_y=.2); light('AREA', (-1.4, -2.4, 2.4), (0, .6, 1.1), 42, (1, .70, .48), .7); return sh
# ---------------------------------------------------------------- checkout time
@moment('parents', at='lobbydawn')
def _(b, place):
    sh = Shot(b['len'], place); dawnlight(); guests(place, [q for q in QUEUE if q[0] < -.55 or q[0] > 1.25 or q[1] > 4.2], sh=sh, cases=.6, seed=9); [act(w, [(0, dict(down, at=(x, 4.9, 0), turn=t, walk=4.2, w=dict(at=1.9), nod=(-2, 0, 0), look=(0, 0, 0), **{a_: h_, p_: IN, 'h' + a_[1]: 'grip'})), (.04, dict(at=(x, 2.05, 0))), (2.0, dict(walk=0)), (2.6, dict(nod=(-2, 0, 11 * s_), w=dict(nod=4)))], sh, 'smile', stare=1, pant=.7, carry=1) for w, x, t, a_, p_, h_, s_ in (('mom', -.02, -2, 'aL', 'pL', (.26, -.06, .66), 1), ('dad', .56, -4, 'aR', 'pR', (-.29, -.06, .62), -1))]; G.camera((.10, -1.55, 1.45), (.24, 2.8, 1.06), 33, 2.8, (.3, 2.1, 1.2), 1); return sh
@moment('handsea', at='shore')
def _(b, place):
    sh = Shot(b['len'], place); v = .62; y = lambda t: -1.05 + v * t; z = lambda q: -max(0, (q - .0) / .42 * .12) if q < 2.6 else -.74; ps = [act(w, [(0, dict(down, at=(0, 0, 0), turn=180, walk=4.4, nod=(0, 0, 0), **{a_: h_, p_: IN, 'h' + a_[1]: 'grip'}))] + ([(2.6, dict(nod=(0, 34 * s_, 6 * s_), look=(14 * s_, 0, 0), w=dict(nod=3)))] if w == 'mom' else []), sh, 'smile', ride=(lambda x: lambda t: (x, y(t)))(x), carry=1, stare=1)[0] for w, x, a_, p_, h_, s_ in (('dad', -.02, 'aL', 'pL', (.29, -.04, .62), 1), ('mom', .56, 'aR', 'pR', (-.26, -.04, .66), -1))]
    if b['node'] == 'bye': k = actor('kid'); give(k, 'rabbit', 1, (0, -.02, -.02), plumb=True); act('kid', [(0, dict(down, at=(-.70, -1.95, 0), turn=192, nod=(2, 6, 0), aR=(-.17, -.04, .60), hR='grip')), (1.5, dict(aL=(.24, -.14, 1.34), hL='open', pL=OUT, fL=(0, 0, 1.6))), (1.9, dict(aL=(.32, -.14, 1.32))), (2.3, dict(aL=(.20, -.14, 1.34))), (2.7, dict(aL=(.32, -.14, 1.32))), (3.2, dict(aL=down['aL'], pL=RIGHT, hL='relaxed', fL=(0, 0, 0)))], sh, 'sad', show=('rabbit',)); act('dee', [(0, dict(down, at=(-1.22, -2.05, 0), turn=188, nod=(-6, 22, 0), aL=(.30, -.04, .74), hL='open'))], sh, 'sad', still=True); G.camera((-.10, -4.45, 1.34), (.02, 3.2, .80), 33, 4, (0, -.6, .9), 1)
    else: G.camera((.32, -4.1, 1.42), (.27, 4, .88), 34, 4, (.3, 0, .9), 0)
    sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        flow(place, t * .14)
        for p in ps: p.root.location.z = z(p.root.location.y)
    sh.apply = ap; return sh
@moment('threedays', at='lobbydawn')
def _(b, place):
    """Three days in five seconds. The sun goes over; they sit down, slump, and one by one sit up."""
    sh = Shot(b['len'], place); spots = [(-1.35, 3.0, -30), (-.70, 3.35, -14), (-.05, 2.75, 8), (.62, 3.3, 20), (1.30, 2.8, 32), (1.75, 3.9, 30), (-1.75, 4.1, -30), (.30, 4.3, 0), (-.60, 4.5, -10)]; q = guests(place, spots, sh=None, seed=9); r = random.Random(4); D1, D2 = b['len'] / 3, b['len'] * 2 / 3; SITF = lambda s_: dict(sink=.46, feet=(-.40, .08), aL=(.20, -.30, .56), aR=(-.20, -.30, .56), pL=FLOOR, pR=FLOOR)
    for i, (p, pf) in enumerate(q): x, y, t = spots[i]; j = r.uniform(-.15, .15); act(p.who, [(0, dict(down, at=(x, y, 0), turn=-t, nod=(-4, 10 * (-1) ** i, 8), lid=(28, -28, 6), aL=(.26, -.34, 1.0) if i % 3 == 0 else down['aL'], hL='open', pL=UP)), (D1 * .55 + j, dict(aL=(.30, -.30, 1.08) if i % 2 else down['aL'], nod=(-8, -16 * (-1) ** i, 4))), (D1 + j, dict(snap=dict(SITF(i), nod=(-26, 8 * (-1) ** i, 10 * (-1) ** i), body=(12, 5 * (-1) ** i, 0), lid=(-6, -14, 8), at=(x + r.uniform(-.12, .12), y - .15, 0)))), (D1 * 1.5 + j, dict(nod=(-30, -6, -12 * (-1) ** i))), (D2 + .1 * i, dict(nod=(-4, 0, 0), body=(0, 0, 0), lid=(46, -40, 6), brow=(12, 12, 0), w=dict(nod=5))), (D2 + .55 + .1 * i, dict(nod=(-14, 0, 0), look=(0, -14, 0), aL=(.12, -.32, .86), aR=(-.12, -.32, .86), pL=UP, pR=UP, hL='open', hR='open'))], sh, 'smile', pant=1.2, seed=i + 1)
    b['node'] != 'cure' and act('dee', [(0, dict(down, at=(-1.30, 1.55, 0), turn=150, walk=3, nod=(-4, 0, 0))), (D1, dict(snap=dict(at=(.72, 1.85, 0), turn=190), walk=0, body=(16, 0, 0), aR=(-.10, -.44, .82), hR='open')), (D2, dict(snap=dict(at=(-.30, 1.75, 0), turn=26, sink=.46, feet=(-.40, .08)), nod=(-24, 0, 12), body=(6, 0, 0), lid=(-14, -20, 0)))], sh, 'rest'); act('rosalind', [(0, dict(down, at=(.10, 1.95, 0), turn=196, aR=(-.12, -.42, .92))), (D1, dict(snap=dict(at=(-1.25, 1.95, 0), turn=140))), (D2, dict(snap=dict(at=(-.86, 1.90, 0), turn=20), nod=(-8, 20, 0), look=(14, -8, 0)))], sh, 'rest'); G.camera((.62, -1.95, 1.95), (.0, 3.0, .86), 29, 3, (0, 2.8, .9), 1); sun = light('SPOT', (-3, 7, 3), (0, 3, .5), 900, (1, .62, .34), .4, 60, .5); amb = light('AREA', (0, 0, 3.0), (0, 3, .5), 40, (.5, .6, 1), 1.6); warm = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.location.y > 7.5]; e = [o.data.energy for o in warm]; sky = [m for m in bpy.data.materials if m.name.startswith('sky')][0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; s0 = sky.default_value; sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t): u = (t % D1) / D1; day = max(0, S(u * 3.14)) ** .6; lights_on(warm, e, .10 + .9 * day); sky.default_value = s0 * (.06 + .94 * day); sun.data.energy = 1400 * day; sun.location = (3.2 - 6.4 * u, 7.0, 1.0 + 2.4 * day); G.look(sun, (.2, 3, .5)); amb.data.energy = 30 + 40 * day; amb.data.color = (.45 + .5 * day, .55 + .3 * day, 1 - .3 * day)
    sh.apply = ap; return sh
@moment('allturn', at='lobbydawn')
def _(b, place):
    sh = Shot(b['len'], place); dawnlight(); q = guests(place, [k for k in QUEUE if k[1] < 5][:14], sh=None, cases=.6, seed=9); ch = (-1.35, 1.75)
    for i, (p, pf) in enumerate(q): t = math.degrees(p.root.rotation_euler.z); x, y = p.root.location.x, p.root.location.y; a = math.degrees(math.atan2(ch[0] - x, -(ch[1] - y))); a = a if a > -180 else a + 360; act(p.who, [(0, dict(at=(x, y, 0), turn=t, nod=(-5, 0, 5 * (-1) ** i), lid=(24, -26, 6), aL=down['aL'], aR=(-.26, -.02, .60) if 'case' in p.props else down['aR'], pL=RIGHT, pR=LEFT, hR='grip' if 'case' in p.props else 'relaxed')), (.45 + .10 * (i % 5), dict(nod=(0, 20, 0), look=(20, 0, 0), w=dict(nod=9))), (1.0 + .12 * (i % 6), dict(turn=t + ((a - t + 180) % 360 - 180) * .8, nod=(3, 4, 6), look=(0, 0, 0), lid=(48, -36, 0), brow=(12, 8, 0), quiet='smile', w=dict(turn=7)))], sh, 'rest', stare=1, pant=.8, seed=i + 1, show=('case',) if 'case' in p.props else ())
    if b['node'] == 'plus': # not breakfast, a wedding
        give(actor('marcus'), 'mic', 1, (0, -.01, .0), (28, 0, 0), plumb=True); give(actor('bride'), 'bouquet', 1, (.03, -.02, .02), plumb=True); act('marcus', [(0, dict(down, at=(ch[0], ch[1], 0), turn=146, aR=(-.04, -.28, 1.02), hR='grip', pR=LEFT, fR=(.2, 0, .3), eR=(-.5, 0, .8), aL=(.40, -.24, 1.26), hL='open', pL=UP, brow=(14, 18, 0), body=(-4, 0, 0))), (1.7, dict(aL=(.10, -.30, 1.0), body=(3, 0, 0)))], sh, 'grin', show=('mic',), trem=.6); act('bride', [(0, dict(at=(ch[0] + .62, ch[1] + .34, 0), turn=150, nod=(-2, 0, 9), aL=(.04, -.27, .84), aR=(-.04, -.28, .84), pL=RIGHT, pR=LEFT, hL='grip', hR='grip')), (1.4, dict(turn=196, nod=(-2, -20, 12), w=dict(turn=4)))], sh, 'grin', stare=1, show=('bouquet',)); G.camera((.90, -1.85, 1.95), (-.10, 2.9, .98), 28, 3, (.2, 2.8, 1.1), 1.5); return sh
    act('chef', [(0, dict(at=(ch[0], ch[1], 0), turn=150, aL=(.44, -.20, 1.30), aR=(-.44, -.20, 1.30), hL='open', hR='open', pL=UP, pR=UP, nod=(6, 0, 0), body=(-5, 0, 0))), (1.8, dict(aL=(.36, -.34, 1.0), aR=(-.36, -.34, 1.0)))], sh, 'grin', pant=2); G.camera((.90, -1.85, 1.95), (-.10, 2.9, .98), 28, 3, (.2, 2.8, 1.1), 1.5); return sh
@moment('deckchairs', at='shore')
def _(b, place):
    sh = Shot(b['len'], place); cols = ((.72, .14, .10), (.10, .30, .42), (.16, .36, .20), (.80, .52, .12)); X = (-1.55, -.55, .45, 1.45); ps = ('pruitt', 'presser', 'chef', 'guest'); R_ = dict(sink=.26, feet=(-.52, .05), body=(-22, 0, 0), aL=(.27, -.20, .70), aR=(-.27, -.20, .70), pL=FLOOR, pR=FLOOR, hL='relaxed', hR='relaxed')
    for i, (x, w) in enumerate(zip(X, ps)):
        L.deckchair((x, -.75, 0), 180 + (i - 1.5) * 5, cols[i]); k = [(0, dict(R_, at=(x, -.80, .06), turn=180 + (i - 1.5) * 5, nod=(6, 0, 0)))]
        if w == 'presser': k += [(1.3, dict(nod=(10, 12, 0))), (2.8, dict(nod=(8, -10, 8), w=dict(nod=3)))]
        if w == 'chef': k += [(.6, dict(aL=(.46, -.10, 1.24), aR=(-.46, -.10, 1.24), hL='open', hR='open')), (1.9, dict(aL=(.30, .10, 1.30), aR=(-.30, .10, 1.30), nod=(12, 0, 0)))] # hands behind his hat
        if w == 'pruitt': k += [(1.0, dict(feet=(-.62, .10))), (1.6, dict(feet=(-.56, .03))), (2.2, dict(feet=(-.62, .10)))]
        act(w, k, sh, 'smile', pant=1.1)
    G.camera((-.25, -4.15, 1.62), (.02, 3.0, .92), 33, 5, (0, -.7, .8), 0); light('AREA', (-1.8, -3.2, 2.6), (0, -.8, .8), 34, (.55, .60, 1), 1.0); sh.tick = lambda t: round(t, 2); sh.apply = lambda t: flow(place, t * .14); sh.full = True; return sh
def seaside(b, place, m, w, first=None, side=-1, dist=1.72, cam=-.30, **kw):
    """Somebody on the steps with the sea behind them, talking to it over their shoulder."""
    sh = Shot(length(b), place); place['marks'][w] = m; h = 1.07 * U.CAST[w]['tall'] + .22 - (first or {}).get('sink', 0); say(b, b['who'], place, m, sh, None, first=first, **kw); G.camera((m[0] + cam, m[1] - dist, h + .02), (m[0] + .10, m[1], h - .10), 46, 2.2, (m[0], m[1] - .15, h), 1); q, wa, g, bl = KEY['shore']; light('AREA', (m[0] - .9, m[1] - 1.1, h + .5), (m[0], m[1], h), 13, (.62, .68, 1), .4); light('AREA', (m[0] + 1.1, m[1] - .3, h + .2), (m[0], m[1], h), 22, (1, .62, .36), .4); light('AREA', (m[0] + .3, m[1] + 1.2, h + .4), (m[0], m[1], h), 24, (1, .50, .26), .4); return sh
@moment('chaircu', at='shore')
def _(b, place): b['set'] = 'shore'; L.deckchair((-.10, -1.0, 0), 42, (.10, .30, .42)); sh = seaside(b, place, (-.10, -1.0, 42), 'presser', first=dict(sink=.26, feet=(-.52, .05), body=(-16, 0, 0), aL=(.27, -.20, .70), aR=(-.27, -.20, .70), pL=FLOOR, pR=FLOOR, at=(-.10, -1.0, .06)), cam=.05, dist=1.60); return sh
BOATS = dict(e_quar=((-9.5, 15, 1.0, 14, 0), (-3.4, 17, 1.05, -6, 0), (3.6, 16, 1.1, 8, 0), (9.5, 14.5, 1.0, 166, 0)), e_chain=((1.5, 8.2, .95, 196, 1),))
@moment('hail', at='shore')
def _(b, place):
    n = b['node']; sh = Shot(length(b), place); bs = [(L.boat((x, y, -.62), s, t, f), y, i) for i, (x, y, s, t, f) in enumerate(BOATS[n])]; quar = n == 'e_quar'; m = dict(dee=(-.42, -.70, 176), rosalind=(-1.10, -.85, 170)); [act(w, [(0, dict(down, at=(*m[w][:2], 0), turn=m[w][2], nod=(0, 0, 0), **(dict(aL=(.34, -.16, 1.34), aR=(-.34, -.16, 1.34), hL='open', hR='open', pL=OUT, pR=OUT, fL=(0, 0, 1.4), fR=(0, 0, 1.4)) if quar else {}))), (LEAD + .6, dict(nod=(0, 10, 0)))], sh, 'rest', trem=1.0 if quar else .2) for w in m]
    G.camera((.05, -3.75, 1.52), (.15, 7, .90) if quar else (.40, 7, .85), 36 if quar else 38, 5, (0, 2, 1), 0); beams = [light('SPOT', (x + .3, y - .4, .42), (0, 0, .8), 900 if quar else 0, (.85, .92, 1), .05, 9, .5) for x, y, s, t, f in BOATS[n][1:3]] if quar else []; sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        flow(place, t * .14)
        for e, y, i in bs: e.location.z = -.62 + .05 * S(t * 1.7 + i * 2); e.rotation_euler.x = .04 * S(t * 1.4 + i)
        for i, o in enumerate(beams): G.look(o, (-.7 + 1.3 * S(t * .9 + i * 2.2), -.6, .7))
    sh.apply = ap; return sh
@moment('shorecu', at='shore')
def _(b, place):
    b['set'] = 'shore'; w = b['who']; n = b['node']; m = dict(dee=(-.20, -1.00, 26), rosalind=(-.35, -.95, 30), guest=(-.10, -.95, 20))[w]; [L.boat((x, y, -.62), s, t, f) for x, y, s, t, f in (((-6.5, 15, 1.0, 14, 0), (1.8, 16, 1.0, 8, 0), (7.5, 15.5, 1.0, -8, 0)) if n == 'e_quar' else ((4.4, 9.5, .9, 196, 1),))]
    f = dict(aL=(.30, -.26, 1.26), aR=(-.30, -.26, 1.26), hL='open', hR='open', pL=OUT, pR=OUT, fL=(0, 0, 1.4), fR=(0, 0, 1.4)) if n == 'e_quar' and w == 'dee' else None
    if b['id'] == 'e_quar4': return seaside(b, place, m, w, gest='cards')
    sh = seaside(b, place, m, w, first=f, dist=1.95 if f else 1.72)
    if w == 'guest': guests(place, [(-1.5, -.1, 176), (-.95, .2, 182), (1.0, .0, 180), (1.6, .25, 186)], sh=sh, seed=5, cases=.8)
    return sh
@moment('handshake', at='lobbydawn')
def _(b, place):
    b['set'] = 'lobbydawn'; sh = Shot(b['len'], place); p = actor('marcus'); give(p, 'arm', 1, (0, -.27, .0), (-90, 0, 0), plumb=True); J = [(1.35 + i * .22, i) for i in range(6)]; mk, dk = (-.56, 1.75, 70), (.60, 1.75, -72)
    act('marcus', [(0, dict(down, at=(mk[0], mk[1], 0), turn=mk[2], nod=(-4, 0, 3), look=(0, 0, 0), brow=(12, 20, 0), aR=(-.04, -.20, .84), hR='grip', pR=LEFT, fR=(0, -.6, 0))), (.55, dict(aR=(-.03, -.24, .98)))] + [(t, dict(aR=(-.03, -.24, .98 + .05 * (-1) ** i))) for t, i in J], sh, 'grit', trem=.5, show=('arm',)); act('dennis', [(0, dict(down, at=(dk[0], dk[1], 0), turn=dk[2], nod=(-6, 0, 8), look=(0, 0, -5), brow=(12, 24, 0), lid=(38, -32, 12), aR=(-.06, -.34, .92), hR='open', pR=LEFT, fR=(0, -1, .2))), (1.0, dict(aR=(-.03, -.44, .94), hR='grip'))] + [(t, dict(aR=(-.03, -.44, .94 + .05 * (-1) ** i))) for t, i in J] + [(2.7, dict(nod=(-14, 0, 4), look=(0, -12, 0), quiet='rest', brow=(16, 16, 0)))], sh, 'smile', stare=1); G.camera((.06, -.55, 1.34), (.05, 1.85, 1.10), 38, 2.2, (.05, 1.7, 1.2), 1); dawnlight(); keylight('lobbydawn', (.05, 1.75, 0), 1.35, 1, 1.0); return sh
@moment('ask_seats')
def _(b, place):
    sh = Shot(ALEN, place); dawnlight(); m = dict(dee=(.10, 2.45, 8), rosalind=(-.52, 2.9, 20), marcus=(.86, 2.75, -14), toby=(1.42, 3.2, -22)); act('dee', [(0, dict(down, at=(*m['dee'][:2], 0), turn=m['dee'][2], nod=(-4, 0, 3), look=(0, -4, 0), aR=(-.14, -.32, .98), hR='grip', pR=OUT, brow=(8, 18, 0))), (1.0, dict(nod=(-2, -26, 0), look=(-20, 0, 0))), (2.0, dict(nod=(-2, 24, 0), look=(20, 0, 0)))], sh, 'sad', show=('keys',)); give(actor('dee'), 'keys', 1, (0, -.02, -.02), plumb=True); [act(w, [(0, dict(down, at=(*m[w][:2], 0), turn=m[w][2], nod=(-3, n_, 3), look=(n_ * .6, 0, 0), brow=(8, 16, 0))), (1.4, dict(nod=(-9, n_ * .3, -3), look=(0, -10, 0)))], sh, 'sad', pant=2) for w, n_ in (('rosalind', 18), ('marcus', -20), ('toby', -22))]; G.camera((-.36, -.45, 1.46), (-.16, 2.8, 1.12), 34, 2.6, (.1, 2.35, 1.3), 1); keylight('lobbydawn', m['dee'], 1.29, -1, 1.1); return sh
@moment('ask_noon')
def _(b, place): sh = Shot(ALEN, place); dawnlight(); [act(w, [(0, dict(down, at=(x, 1.95, 0), turn=t, nod=(-3, 0, 5 * s_), look=(0, 2, 0), **{a_: h_, p_: IN, 'h' + a_[1]: 'grip'})), (.9 + .3 * (s_ > 0), dict(nod=(-4, 6 * s_, -7 * s_), look=(-4 * s_, 2, 0))), (2.1, dict(nod=(-2, -4 * s_, 6 * s_)))], sh, 'smile', stare=1, pant=.8) for w, x, t, a_, p_, h_, s_ in (('mom', .16, -6, 'aL', 'pL', (.26, -.06, .66), 1), ('dad', .74, -10, 'aR', 'pR', (-.29, -.06, .62), -1))]; G.camera((-.42, -.45, 1.42), (.10, 2.0, 1.16), 38, 2.2, (.4, 1.8, 1.3), 1); keylight('lobbydawn', (.45, 1.95, -8), 1.3, -1, 1.2); return sh
ASKS.update({'ask_arm': dict(set='corridor4'), 'ask_kid': dict(set='nursery'), 'ask_down': dict(set='corridor4'), 'ask_laundry': dict(set='laundry'), 'ask_pent': dict(set='penthouse'), 'ask_deal': dict(set='van'), 'ask_seats': dict(set='lobbydawn'), 'ask_noon': dict(set='lobbydawn')})
