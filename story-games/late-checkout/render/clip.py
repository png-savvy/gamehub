"""The test clip, shot like stop-motion: twelve pictures a second, bodies move every second picture, mouths are swapped.
blender -b --factory-startup -P clip.py -- shot[,shot] [width] [spp] [first-frame-only]"""
import sys, math, json, hashlib, random; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy, puppets as U, stage as G, craft as K, sets as Z, shots as X
HERE = Path(__file__).resolve().parent.parent; OUT = G.OUT / 'clip'; CUT = json.loads((HERE / 'audio' / 'cut.json').read_text()); FPS = 12; ALL = ('rest', 'smile', 'sad', 'M', 'A', 'E', 'I', 'O', 'U', 'F', 'L')
ease = lambda u: u * u * (3 - 2 * u)
class Act:
    """One puppet's performance: keys are (second, {what: value}); each thing eases from key to key and holds after."""
    def __init__(s, p, lines=(), quiet='rest', keys=(), blinks=(), lid=None, boil=.35):
        s.p, s.lines, s.quiet, s.blinks, s.boil = p, lines, quiet, blinks, boil; s.tracks = {}
        for t, d in keys:
            for k, v in d.items(): s.tracks.setdefault(k, []).append((t, v if hasattr(v, '__len__') and not isinstance(v, str) else (v,)))
        s.baselid = lid or p.d['lids']
    def at(s, k, t, default=(0,)):
        tr = s.tracks.get(k)
        if not tr: return default
        if t <= tr[0][0]: return tr[0][1]
        for (a, v), (b, w) in zip(tr, tr[1:]):
            if t < b:
                if isinstance(v[0], str): return v
                q = min(1, max(0, (t - (b - min(.42, b - a))) / min(.42, b - a))); return tuple(x + (y - x) * ease(q) for x, y in zip(v, w))
        return tr[-1][1]
    def state(s, t):
        two = math.floor(t * FPS / 2) * 2 / FPS; m = s.quiet
        for start, syl in s.lines:
            for a, b, v in syl:
                if start + a <= t < start + b: m = v
        m = s.at('mouth', t, (m,))[0] if m == s.quiet and 'mouth' in s.tracks else m; g = random.Random(hash((s.p.who, round(two * FPS)))) if False else random.Random(sum(map(ord, s.p.who)) * 1000 + round(two * FPS)); j = lambda: g.uniform(-s.boil, s.boil); talk = 0 if m == s.quiet else 1
        nod = s.at('nod', two, (0, 0, 0)); nod = tuple(round(v + j() * (1 + talk * 1.6), 2) for v in nod); look = tuple(round(v, 1) for v in s.at('look', two, (0, 0, 0))); brow = tuple(round(v, 1) for v in s.at('brow', two, (0, 0, 0))); lid = [6 * round(v / 6) for v in s.at('lid', two, s.baselid)]
        for b in s.blinks:
            if b <= t < b + .09 or b + .17 <= t < b + .25: lid = [6, -24, lid[2]]
            elif b + .09 <= t < b + .17: lid = [-18, -20, lid[2]]
        body = tuple(round(v, 3) for v in s.at('body', two, (0, 0, 0))); return dict(m=m, nod=nod, look=look, brow=brow, lid=lid, body=body, arm=[s.at('arm0', two, (None,))[0], s.at('arm1', two, (None,))[0]])
    def pose(s, st):
        p = s.p; p.mouth(st['m']); p.nod(*st['nod']); p.look(*st['look']); p.brow(*st['brow']); p.lid(*st['lid']); p.body.rotation_euler = [math.radians(v) for v in st['body']]
def said(line, t0): return (t0, [tuple(x) for x in CUT['mouths'][line]])
def close(at, to, lens, focus, f=1.8, roll=0): return G.camera(at, to, lens, f, focus, roll)
def key(p, side=1, warm=1, k=16): # a face light hung off the puppet's own shoulder
    r = p.root; a = r.rotation_euler.z; F = lambda x, y, z: (r.location.x + x * math.cos(a) - y * math.sin(a), r.location.y + x * math.sin(a) + y * math.cos(a), z); h = p.sz + .22
    G.light('AREA', F(side * .75, -.95, h + .38), F(0, 0, h), k * warm, (1, .72, .44), .28); G.light('AREA', F(-side * .8, -.3, h - .05), F(0, 0, h), k * .42, (.22, .80, .52), .4); G.light('AREA', F(-side * .5, .8, h + .5), F(0, 0, h), k * 1.5, (.40, .62, 1), .35); return F, h
def lobbyset(light=0): G.reset((.004, .006, .010)); Z.lobby(light, 1.7)
CALM = (((.26, .02, .84), (.20, -.10, .62), 'relaxed', (-1, 0, 0)), ((-.26, .02, .84), (-.20, -.10, .62), 'relaxed', (1, 0, 0)))
def dee_(at=(-.52, 2.05, 0), turn=34, arms=None): return U.Puppet('dee', at, turn, mouths=ALL, arms=arms or CALM)
def marcus_(at=(.52, 2.15, 0), turn=-26, arms=None): return U.Puppet('marcus', at, turn, mouths=ALL + ('grit',), arms=arms or (((.40, -.04, .90), (.16, -.30, 1.00), 'claw', (0, 1, 0)), ((-.40, -.04, .90), (-.13, -.31, .97), 'claw', (0, 1, 0))))
def door(name='door'):
    """He hammers on the glass; then he is not there any more."""
    lobbyset(); n = G.light('AREA', (-.6, 7.6, 2.2), (-.22, 6.4, 1.3), 60, (.5, .7, 1), .6); G.light('AREA', (-.18, 5.7, 2.3), (-.18, 6.7, 1.5), 34, (1, .74, .5), .3); man = X.knocker('scream', 'A', 'E', 'O'); man.root.location = (-.18, 6.42, .16); d = CUT['at'][name]; says = [said(*q) for q in d['lines']]; T = d['len']; gone = d['gone']; hands = [man.armspec[0][1:], man.armspec[1][1:]]; lit = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.location.y > 6.3]; base = [o.data.energy for o in lit]
    G.light('AREA', (-.3, 4.9, 1.6), (-.2, 6.3, 1.4), 7, (1, .7, .45), .4).visible_glossy = False; close((-.62, 4.35, 1.42), (-.14, 6.2, 1.42), 46, (-.2, 6.1, 1.4), 2.0, 2)
    def st(t):
        two = math.floor(t * 6) / 6; hit = [h for h in d['hits'] if 0 <= two - h < .17]; f = [x for x in d['flash'] if 0 <= t - x < .25]; m = next((dict(M='E', F='E', L='E', U='O', I='E', A='scream').get(v, v) for a0, sy in says for a, b, v in sy if a0 + a <= t < a0 + b), 'E'); m = 'scream' if t >= gone - .05 else m; return dict(m=m, y=round((.10 if hit else .0) * 1.0, 2), side=len([h for h in d['hits'] if h <= two]) % 2, x=0 if t < gone else round(min(1, (t - gone) / .33), 2), f=0 if not f else (1 if t - f[0] < .09 else .35))
    def po(s):
        man.root.location.y = 6.80 - .06 * (s['y'] > 0); man.body.rotation_euler = (math.radians(-3 + 3 * (s['y'] > 0)), math.radians(4 - 8 * s['side']), 0); man.root.location.x = -.18; man.root.location.y += 2.2 * s['x'] ** 1.5; man.root.location.z = .16 + .25 * s['x']; man.root.rotation_euler.x = math.radians(-55 * s['x']); man.lid(54, -52, 12); man.mouth(s['m']); [man.show(False) if s['x'] >= .98 else None]
        for o, e in zip(lit, base): o.data.energy = e * (1 + 9 * s['f'])
    return T, st, po
def door2(): return door('door2')
def wide():
    lobbyset(); g = X.gang(); man = X.knocker(); X.lobby_light(); G.camera((.62, -1.95, 2.12), (-.02, 2.6, .98), 30, 2.0, (0, 1.75, 1.3), -2.5); d = CUT['at']['wide']; lit = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.location.y > 6.3]; base = [o.data.energy for o in lit]; o0 = {k: tuple(p.neck.rotation_euler) for k, p in g.items()}
    def st(t): two = math.floor(t * 6) / 6; hit = len([h for h in d['hits'] if h <= two]); f = [x for x in d['flash'] if 0 <= t - x < .25]; return dict(h=hit, b=any(0 <= two - h < .17 for h in d['hits']), f=0 if not f else (1 if t - f[0] < .09 else .35))
    def po(s):
        r = random.Random(s['h'])
        for k, p in g.items(): a = o0[k]; p.neck.rotation_euler = (a[0] + math.radians(r.uniform(-2, 2) + (-4 if s['b'] else 0)), a[1] + math.radians(r.uniform(-2, 2)), a[2] + math.radians(r.uniform(-3, 3))); p.body.rotation_euler.x = math.radians(-2.5 if s['b'] else 0)
        man.root.location.y = 6.50 - .08 * s['b']; man.body.rotation_euler.y = math.radians(5 if s['h'] % 2 else -5)
        for o, e in zip(lit, base): o.data.energy = e * (1 + 10 * s['f'])
    return d['len'], st, po
def solo(name, p, act):
    return CUT['at'][name]['len'], act.state, act.pose
def L(n, i=0): return CUT['at'][n]['lines'][i]
def marcus1():
    lobbyset(); p = marcus_(); F, h = key(p, 1); close(F(.30, -1.72, h - .06), F(-.03, 0, h - .07), 58, F(0, -.17, h)); l, t = L('marcus1'); return solo('marcus1', p, Act(p, [said(l, t)], 'grit', [(0, dict(nod=(4, -22, -4), look=(-14, 0, 0), brow=(10, 16, 0), lid=(54, -48, 6))), (t + .4, dict(nod=(-4, -16, -3))), (t + 1.1, dict(nod=(-6, -10, 3), look=(-22, 1, 0))), (t + 2.3, dict(nod=(-2, 4, 5), look=(26, 2, 0), brow=(14, 20, 0))), (t + 3.2, dict(nod=(-5, -14, -4), look=(-16, 0, 0)))], [t + 1.9], boil=.9))
def dee1():
    lobbyset(); p = dee_(); F, h = key(p, -1, .9); close(F(-.24, -1.55, h - .05), F(.03, 0, h - .07), 60, F(0, -.15, h)); l, t = L('dee1'); e = CUT['at']['dee1']['len']; return solo('dee1', p, Act(p, [said(l, t)], 'sad', [(0, dict(nod=(2, 24, 3), look=(16, 1, 0), brow=(5, 14, 0), lid=(30, -34, 6))), (t + .2, dict(look=(12, 0, 0))), (t + 1.9, dict(nod=(-6, 12, 5), look=(-2, -12, 0), brow=(7, 19, 0), lid=(20, -34, 8))), (e - .5, dict(nod=(-9, 6, 7), look=(-6, -18, 0), lid=(12, -30, 8)))], [t + 1.6, e - .9]))
def marcus2():
    lobbyset(); p = marcus_(); F, h = key(p, 1, .8); close(F(.10, -1.30, h - .02), F(0, 0, h - .05), 60, F(0, -.17, h)); l, t = L('marcus2'); e = CUT['at']['marcus2']['len']; return solo('marcus2', p, Act(p, [said(l, t)], 'grit', [(0, dict(nod=(0, 8, 2), look=(24, 2, 0), brow=(13, 18, 0), lid=(54, -48, 6))), (t + .9, dict(nod=(-3, 2, 5), look=(14, 0, 0))), (e - .55, dict(nod=(3, 0, 0), look=(0, 2, 0), brow=(18, 12, 0), lid=(60, -54, 0))), (e - .1, dict(nod=(2, -34, -4), look=(-26, 0, 0)))], [t + .55], boil=.8))
DA = lambda close_: (((.33, .03, .82), (.47, -.06, .98), 'grip', (-.3, -1, 0)), ((-.30, -.03, .84), (-.14, -.33, .99), 'open', (0, .3, 1)) if close_ else ((-.29, .03, .84), (-.10, -.20, .82), 'relaxed', (0, 1, .3)))
def dennis_(hand=True): X.corridor(); p = U.Puppet('dennis', (-.12, 1.35, 0), 6, mouths=ALL + ('grin',), arms=DA(hand)); tr = Z.trolley((.62, 1.75, 0), 78); G.light('AREA', (-.75, -.7, 1.75), (-.1, 1.2, 1.36), 34, (1, .74, .46), .30); G.light('AREA', (.6, -.6, .35), (-.1, 1.2, 1.3), 7, (.35, 1, .55), .3); G.light('AREA', (.9, 2.6, 2.3), (0, 1.4, 1.4), 26, (.18, .9, .50), .5); return p, tr
def dennis1():
    p, tr = dennis_(False); l, t = L('dennis1'); e = CUT['at']['dennis1']['len']; G.camera((-.22, -1.10, 1.02), (.10, 1.35, 1.12), 34, 1.8, (-.12, 1.2, 1.38), 2); a = Act(p, [said(l, t)], 'smile', [(0, dict(nod=(-10, 10, 4), look=(0, 0, -5), brow=(2, 4, 0), lid=(18, -24, 4), y=1.7)), (t - .55, dict(y=0)), (t - .15, dict(nod=(-2, 2, 8), lid=(30, -30, 4), brow=(8, 9, 0))), (t + 1.2, dict(nod=(-13, 0, 2), body=(5, 0, 0))), (t + 1.7, dict(nod=(-1, 2, 9), body=(0, 0, 0))), (e - .5, dict(nod=(-3, 4, 14), mouth=('smile',))), (e - .3, dict(mouth=('grin',)))], [t + 1.25])
    def st(tm): s = a.state(tm); two = math.floor(tm * 6) / 6; s['y'] = round(a.at('y', two)[0], 2); return s
    def po(s): a.pose(s); p.root.location.y = 1.35 + s['y']; p.root.location.z = .012 * (round(s['y'] * 10) % 2); tr.location.y = 1.75 + s['y']
    return e, st, po
def marcus3():
    lobbyset(); p = marcus_((.52, 2.15, 0), -26); F, h = key(p, 1, .8); close(F(-.12, -1.45, h - .05), F(.02, 0, h - .08), 58, F(0, -.17, h)); l, t = L('marcus3'); return solo('marcus3', p, Act(p, [said(l, t)], 'grit', [(0, dict(nod=(3, 4, 0), look=(0, 2, 0), brow=(18, 12, 0), lid=(60, -54, 0))), (t + .7, dict(nod=(0, 0, 6), look=(16, -4, 0), brow=(14, 20, 0))), (t + 1.3, dict(nod=(2, 2, -5), look=(0, 1, 0), brow=(20, 16, 0)))], [t + .6], boil=1.0))
def dennis2():
    p, tr = dennis_(); l, t = L('dennis2'); e = CUT['at']['dennis2']['len']; G.camera((-.20, -.30, 1.26), (-.06, 1.35, 1.27), 42, 1.6, (-.12, 1.18, 1.38), 3); return solo('dennis2', p, Act(p, [said(l, t)], 'grin', [(0, dict(nod=(-3, 4, 12), look=(0, -1, -5), brow=(8, 9, 0), lid=(30, -30, 4))), (t + .5, dict(nod=(-6, 0, 5), body=(2, 0, 0))), (t + 1.2, dict(nod=(-9, -2, -6), lid=(48, -36, 0), brow=(12, 0, 0), body=(6, 0, 0))), (e - .4, dict(nod=(-4, 0, -14)))], [], boil=.5))
def dee2():
    lobbyset(); p = dee_((-.30, 1.9, 0), 6); F, h = key(p, -1); close(F(.18, -1.42, h - .04), F(-.03, 0, h - .07), 60, F(0, -.15, h)); l, t = L('dee2'); return solo('dee2', p, Act(p, [said(l, t)], 'rest', [(0, dict(nod=(2, 0, 0), look=(2, 1, 0), brow=(9, 8, 0), lid=(42, -40, 0))), (t + .4, dict(nod=(-3, 0, 4), brow=(6, 14, 0), lid=(30, -34, 4))), (t + 1.5, dict(nod=(-1, 2, 7), look=(1, 0, 0))), (t + 2.6, dict(nod=(-5, 0, 3), brow=(7, 17, 0)))], [t + 1.0, t + 2.9]))
def dennis3():
    p, tr = dennis_(False); l, t = L('dennis3'); e = CUT['at']['dennis3']['len']; G.camera((-.02, -.02, 1.30), (-.12, 1.35, 1.35), 48, 1.6, (-.12, 1.18, 1.38), 0); return solo('dennis3', p, Act(p, [said(l, t)], 'sad', [(0, dict(nod=(-3, 0, -8), look=(0, 0, -5), brow=(6, 4, 0), lid=(36, -30, 0), mouth=('smile',))), (t - .5, dict(nod=(-6, -2, -3), brow=(8, 16, 0), mouth=('sad',), lid=(24, -30, 8))), (t + .9, dict(nod=(-12, -5, 2), look=(-4, -14, -3), brow=(9, 22, 0))), (t + 2.0, dict(nod=(-7, 0, 6), look=(0, 3, -4), brow=(11, 24, 0), lid=(30, -30, 10))), (e - .3, dict(nod=(-8, 0, 8)))], [t + .7, e - .8]))
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; w = int(a[1]) if len(a) > 1 else 1280; spp = int(a[2]) if len(a) > 2 else 32; probe = len(a) > 3
    for name in a[0].split(','):
        T, st, po = globals()[name](); G.develop(.28); sc = bpy.context.scene; sc.cycles.adaptive_threshold = .06; sc.cycles.adaptive_min_samples = 6; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 3; sc.cycles.max_bounces = 5; d = OUT / name; d.mkdir(parents=True, exist_ok=True); order = []
        for i in range(round(T * FPS)):
            s = st(i / FPS + .001); k = hashlib.md5((name + json.dumps(s)).encode()).hexdigest()[:10]; order.append(k); f = d / f'{k}.png'
            if probe and i != round(T * FPS * float(a[3])): continue
            if f.exists(): continue
            po(s); G.shoot(f, w, round(w * 9 / 16), spp)
        if not probe: (d / 'order.json').write_text(json.dumps(order))
        print('DONE', name, len(order), len(set(order)), flush=True)
