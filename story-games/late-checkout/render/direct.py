"""The director. stage(beat id) builds the place, brings on the puppets and returns a Shot: who acts, where the camera is bolted, how long
it runs. Lines are staged from their notes in story/script.py (mood, gesture, look); the silent moments have a function each."""
import json, math, random, sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent))
import puppets as U, troupe as R, perform as P, places as L, stage as G, craft as K, sets as Z, bpy, numpy as np
from mathutils import Vector, Matrix
from stage import box, cyl, tube, ball, light, lathe
HERE = Path(__file__).resolve().parent.parent; STORY = json.loads((HERE / 'story' / 'story.json').read_text()); cf = HERE / 'audio' / 'cut_full.json'; CUT = json.loads(cf.read_text()) if cf.exists() else {}
V = Vector; D = math.pi / 180; S, C = math.sin, math.cos; WARM, GREEN, BLUE = (1, .72, .44), (.22, .80, .52), (.40, .62, 1)
UP, OUT, IN, FLOOR, LEFT, RIGHT = (0, -.2, 1), (0, -1, .1), (0, 1, 0), (0, 0, -1), (1, 0, 0), (-1, 0, 0)
BEATS = {b['id']: dict(b, node=n, set=d['set']) for n, d in STORY['nodes'].items() for b in d['beats']}
WHO = dict(marcus2='marcus')
LEAD, TAIL = .30, .55
# how each mood sits in the face and the body: brow, lids (added to their own), head, mouth when quiet, how much the hands go, tremble, breath
M = dict(tired=((2, 8, 0), (-10, 2, 2), (-3, 0, 4), 'rest', .5, 0, 1.6), upset=((10, 16, 0), (12, -8, 4), (0, 0, -3), 'grit', 1.2, .8, 3), smug=((4, 0, 8), (-6, 2, -2), (4, 0, 6), 'smile', .6, 0, 1.7), worried=((10, 18, 0), (6, -4, 6), (-2, 0, -5), 'sad', .7, .6, 2.6), uneasy=((6, 13, 0), (6, -5, 3), (-1, 0, 3), 'rest', .5, .3, 2.2), terror=((14, 24, 0), (20, -14, 6), (-2, 0, 5), 'E', .7, 2, 8), scared=((13, 19, 0), (16, -12, 6), (0, 0, 3), 'grit', .7, 1.4, 5), sad=((8, 21, 0), (-6, 2, 9), (-7, 0, 6), 'sad', .5, .2, 2), firm=((0, -7, 0), (2, -4, -4), (2, 0, 0), 'rest', .9, 0, 2.2), relief=((10, 15, 0), (0, 0, 6), (3, 0, 6), 'smile', .8, .5, 4), haunted=((6, 16, 0), (10, -8, 2), (-3, 0, 2), 'rest', .35, .4, 1.8), shock=((16, 12, 0), (22, -16, 0), (2, 0, 0), 'rest', .5, .5, 3), hope=((13, 22, 0), (14, -10, 8), (3, 0, 4), 'E', .7, 1.4, 6), guilt=((5, 18, 0), (-8, 3, 8), (-9, 0, -5), 'sad', .45, .3, 2), polite=((8, 7, 0), (4, -3, 2), (1, 0, 6), 'smile', .7, 0, 1.8), hungry=((11, 2, 0), (16, -8, 0), (-5, 0, -7), 'grin', .5, .3, 2.4), gentle=((7, 14, 0), (0, 0, 5), (-2, 0, 6), 'smile', .6, 0, 1.7), touched=((13, 24, 0), (6, -3, 9), (-1, 0, 9), 'smile', .7, .4, 2.6), baffled=((16, 6, 8), (16, -12, 0), (1, 0, 8), 'rest', .9, .5, 2.6), panic=((18, 21, 0), (24, -16, 4), (2, 0, -3), 'grit', 1.2, 2, 8), eager=((14, 16, 0), (16, -8, 2), (2, 0, 9), 'grin', .9, .2, 5), deadpan=((0, 0, 0), (-10, 2, 0), (0, 0, 0), 'rest', .2, 0, 1.5), proud=((9, 10, 0), (2, 0, 3), (5, 0, 5), 'smile', .8, 0, 1.9), eerie=((9, 1, 0), (18, -10, 0), (-4, 0, 8), 'smile', .3, 0, 1.0), eerie2=((2, 2, 0), (4, -4, 0), (0, 0, 3), 'smile', .2, 0, 1.0), grand=((6, -5, 8), (-8, 2, -4), (6, 0, 3), 'rest', .6, 0, 1.8), offended=((8, -8, 6), (6, -4, -6), (4, 0, -5), 'rest', .5, 0, 1.6), queasy=((9, 20, 0), (-2, 0, 8), (-4, 0, -6), 'sad', .6, 1, 4), sly=((6, -3, 9), (-6, 3, -3), (-3, 0, 8), 'smile', .7, 0, 1.9), delighted=((13, 8, 0), (8, -4, 0), (4, 0, 7), 'grin', .9, .2, 2.4), joy=((15, 14, 0), (14, -6, 0), (4, 0, 5), 'grin', 1.3, .6, 5), focused=((-1, -4, 0), (-4, 0, -2), (-6, 0, 2), 'rest', .3, .2, 2.4), realise=((9, 10, 0), (12, -8, 0), (-1, 0, 2), 'rest', .5, .3, 2.6), dry=((3, -2, 6), (-9, 2, -2), (3, 0, 4), 'rest', .4, 0, 1.6), hopeful=((11, 17, 0), (8, -4, 5), (2, 0, 6), 'smile', .7, .3, 2.6), thinking=((3, 3, 6), (-2, 0, 0), (-2, 0, 7), 'rest', .4, 0, 1.8), grim=((-1, 5, 0), (-6, 0, 0), (-3, 0, 0), 'sad', .35, 0, 1.6), bridal=((12, 4, 0), (12, -6, 0), (0, 0, 9), 'grin', .4, 0, 1.0), showman=((14, 13, 0), (18, -12, 3), (5, 0, 0), 'grin', 1.4, 1, 5), fury=((-4, -17, 0), (12, -8, -9), (-7, 0, 0), 'grit', .6, .3, 1.4), menace=((-3, -13, 0), (6, -4, -7), (-7, 0, 4), 'rest', .5, 0, 1.3), bliss=((13, 20, 0), (-22, 8, 6), (6, 0, 9), 'smile', .6, 0, 2), tender=((9, 17, 0), (-6, 2, 7), (-3, 0, 8), 'smile', .6, 0, 1.7), bored=((-1, -2, 3), (-10, 3, -3), (3, 0, -5), 'rest', .3, 0, 1.4), angry=((-2, -14, 0), (8, -6, -7), (-2, 0, 0), 'rest', .9, .5, 3))
KEY = dict(stairwell=(.8, (1, .74, .48), (.40, .54, 1), (.50, .62, 1)), gallery=(1, (1, .74, .46), GREEN, BLUE), forecourt=(1, (1, .70, .46), BLUE, (1, .55, .28)), cutaway=(1, WARM, GREEN, BLUE), miami=(1.15, (1, .84, .64), (.60, .66, .95), (1, .76, .46)), home=(1, (1, .70, .42), (.42, .50, .95), (.46, .62, 1)), cardset=(.9, (1, .80, .60), (.95, .60, .45), (.60, .76, 1)), roadblock=(.8, (.66, .78, 1), (1, .56, .32), (.86, .93, 1)), seabed=(.5, (.35, 1, .85), BLUE, (.2, .9, .8)), inferno=(1, WARM, BLUE, WARM), lobby=(1, WARM, GREEN, BLUE), lobbydark=(.85, (.50, .66, 1), (.20, .30, .75), (.40, .62, 1)), lobbydawn=(1.05, (1, .70, .46), (.45, .52, .95), (1, .55, .28)), corridor=(1, WARM, GREEN, (.18, .9, .5)), corridor4=(1, (1, .70, .46), (.45, .42, .95), (.40, .55, 1)), lift=(1, (1, .86, .60), GREEN, (.85, .95, .55)), cabin=(.75, (.95, .92, .62), GREEN, (.92, .92, .55)), bedroom=(1, (1, .70, .42), (.24, .44, .95), (.36, .56, 1)), underbed=(.6, WARM, BLUE, BLUE), ballroom=(1.05, (1, .72, .48), (.80, .30, .62), (.40, .56, 1)), dining=(1.05, (1, .70, .36), (.80, .42, .16), (1, .62, .28)), spa=(1, (1, .80, .60), (.10, .80, .72), (.12, .95, .85)), van=(.55, (1, .66, .42), (.42, .52, 1), (1, .50, .28)), shore=(1, WARM, BLUE, (1, .5, .25)), nursery=(.95, (1, .70, .40), (.24, .40, .90), (.40, .58, 1)), laundry=(1, (1, .74, .48), (.36, .85, .62), (.80, 1, .86)), penthouse=(1, (1, .72, .44), (.20, .62, .52), (.44, .60, 1)), vanout=(1, (1, .72, .48), BLUE, (1, .52, .30)), car=(1, (1, .72, .48), BLUE, (1, .52, .30)))
class Shot:
    def __init__(s, T, place): s.T = T; s.place = place; s.cast = []; s.still = []; s.tick = None; s.apply = None; s.movers = []; s.full = False; s.says = None; s.fx = {}; s.spp = 1.
    def frame(s, i):
        st = [pf.state(i) for _, pf in s.cast]; x = s.tick((i // 2) * 2 / P.FPS) if s.tick else None; return st, x
    def put(s, fr):
        for (p, _), st in zip(s.cast, fr[0]): P.put(p, st)
        if s.apply: s.apply(fr[1])
AC = {}
HOME = [False]
def actor(who):
    w = {'marcus2': 'marcus'}.get(who, who); w = 'deeh' if w == 'dee' and HOME[0] else w
    if (who, 0) not in AC: AC[who, 0] = R.Actor(w); (STAFF[0] in ('badges', 'serve', 'over') and w in TAGGED or STAFF[0] == 'overmon' and w in ('marcusx', 'rosalindx')) and tag(AC[who, 0], base(w))
    return AC[who, 0]
def cut(b):
    """(words' mouth shapes, loudness, seconds) of a line. Before the voices are cut, something plausible."""
    if b.get('say') in CUT: q = CUT[b['say']]; return q['mouths'], q['env'], q['len']
    n = len(b['text'].split()); T = .30 * n + .3; g = random.Random(b['id']); return [(i * .15, i * .15 + .1, g.choice('AEIOUMFL')) for i in range(int(T / .15))], [.5 * abs(S(i * .4)) for i in range(int(T * 24))], T
def base(who): return CASTBASE.get(who, who)
CASTBASE = dict(rosalindx='rosalind', visitorx='visitor', marcusx='marcus', marcus2='marcus', deex='dee', deeh='dee', deehx='dee', tobyx='toby', vanex='vane', halloranx='halloran', guestw='guest', dennisw='dennis', momw='mom')
TAGGED = dict(marcus='PAMELA', rosalind='GARY'); STAFF = [''] # the badges they were given in the laundry
def tag(p, who):
    """Somebody else's name, pinned to whatever is on their chest."""
    x, z = (.098, .985 * p.T) if who == 'marcus' else (.075, .915 * p.T); hit = [r[1].y for o in p.body.children if o.type == 'MESH' for r in [o.ray_cast((x, -1, z), (0, 1, 0))] if r[0]]; y = min(hit or [-.16]) - (.026 if who == 'rosalind' else .014); e = U.empty('tag', (x, y, z), p.body); e.rotation_euler = (-.10, math.radians(-5), math.radians(16)); g = K.brass(.2); o = box((0, 0, 0), (.112, .008, .040), g, bevel=.004); o.parent = e; t = G.word(TAGGED[who], (0, -.0052, 0), .0265, K.paint((.03, .01, .01), .5, 0), extrude=.0008); t.parent = e
# ---------------------------------------------------------------- things to hold
def goods(k):
    """Builds a prop; the origin is where a fist closes, +Z towards the wrist."""
    e = G.bpy.data.objects.new(k, None); before = set(bpy.data.objects); br = K.brass(.25)
    if k == 'phone': d = K.paint((.02, .02, .02), .2, .8); tube([[(0, -.02, -.12), (0, -.035, 0), (0, -.02, .12)]], .017, d); [ball((0, .0, z), .034, d, (1, .7, 1)) for z in (-.12, .12)]
    if k == 'cards':
        for i in range(5): a = (i - 2) * 15; o = box((0, 0, 0), (.062, .003, .092), K.paint((.90, .86, .76), .4), bevel=.002); m = Matrix.Rotation(a * D, 4, 'Y') @ Matrix.Translation((0, i * .004, .07)); o.matrix_world = m; q = box((0, 0, 0), (.026, .004, .026), K.paint((.55, .03, .04) if i % 2 else (.03, .03, .03), .4), bevel=0); q.matrix_world = m @ Matrix.Translation((0, .001, .012)) @ Matrix.Rotation(45 * D, 4, 'Y')
    if k == 'keys': bpy.ops.mesh.primitive_torus_add(major_radius=.026, minor_radius=.0035); bpy.context.object.data.materials.append(br); bpy.context.object.rotation_euler = (math.pi / 2, 0, 0); [tube([[(x * .5, 0, -.026), (x, 0, -.055), (x * 1.3, 0, -.105)]], .0055, br) for x in (-.02, .0, .022)]; box((.0, .0, -.085), (.045, .010, .075), K.paint((.55, .03, .04), .3), (0, 14, 0), .004)
    if k == 'cash': [box((0, .0 + i * .022, 0), (.15, .020, .066), K.cloth('rough_linen', (.42, .58, .38), .2, .4, grey=.7), (0, 0, 2 * (i % 2)), .003) for i in range(3)]; [box((0, .0 + i * .022, 0), (.030, .0215, .068), K.paint((.85, .80, .66), .6), (0, 0, 2 * (i % 2)), .001) for i in range(3)]
    if k == 'page': box((0, 0, .06), (.19, .003, .25), K.paint((.86, .82, .70), .8, 0), (6, 0, 0), .001); [box((0, -.004, .15 - i * .022), (.14 if i % 3 else .09, .002, .005), K.paint((.12, .11, .11), .8, 0), (6, 0, 0), 0) for i in range(8)]
    if k == 'mop': w = L.wood((.62, .42, .26)); cyl((0, 0, -.12), .013, 1.35, w); U.locks('mop', [[(0, 0, -.78), (.05 * C(a), .05 * S(a), -.80), (.11 * C(a), .11 * S(a), -.90)] for a in (i * .33 for i in range(19))], .013, K.wool((.62, .58, .50), 1.4), None, .7); splat = G.splat((0, 0, -.90), .05, 3)
    if k == 'bouquet': L.flowers((0, 0, .10), .095, 22, 4, ((.90, .86, .80), (.52, .03, .07), (.55, .05, .08))); [tube([[(x, 0, .06), (x * .4, 0, -.06), (x, 0, -.16)]], .006, K.paint((.08, .20, .07), .5)) for x in (-.02, 0, .02)]; box((0, 0, -.02), (.05, .05, .06), L.velvet((.85, .72, .70)), bevel=.015)
    if k == 'mic': cyl((0, 0, .02), .015, .15, K.paint((.03, .03, .035), .3), r2=.019); ball((0, 0, .115), .032, K.brass(.1, (.62, .62, .66)))
    if k == 'glass': lathe((0, 0, -.06), [(0, 0), (.03, 0), (.005, .006), (.005, .07), (.05, .13), (.052, .135)], K.glass((.95, 1, .98), .01)); cyl((0, 0, .045), .034, .035, K.wax((.75, .35, .05)), r2=.046); ball((.03, 0, .085), .013, K.wax((.55, .02, .03)))
    if k == 'tumbler': lathe((0, 0, -.055), [(0, 0), (.030, 0), (.037, .115), (.0345, .115), (.0285, .010), (0, .010)], K.thin()); cyl((0, 0, -.004), .0285, .080, K.thin((.55, .82, .92), .06), r2=.0335)
    if k == 'sample': g = K.glass((.45, .95, .85), .03); lathe((0, 0, -.02), [(0, 0), (.040, 0), (.042, .13), (.016, .18), (.015, .22), (0, .22)], g); box((0, -.041, .05), (.062, .006, .075), K.paint((.85, .88, .80), .5), bevel=.002); G.word('BELVEDERE', (0, -.0455, .055), .0125, K.paint((.05, .16, .13), .5, 0), extrude=.0005); rb = L.velvet((.62, .04, .06)); [tube([[(0, -.012, .152), (s * .03, -.03, .175), (s * .045, -.03, .150), (s * .02, -.028, .146), (0, -.018, .152)]], .005, rb) for s in (-1, 1)]; lathe((0, 0, .148), [(.020, 0), (.022, .008), (.018, .014)], rb)
    if k == 'torch': tk = K.paint((.05, .05, .055), .3, .6); cyl((0, .02, 0), .020, .17, tk, (90, 0, 0)); cyl((0, -.085, 0), .036, .05, tk, (90, 0, 0), r2=.022); cyl((0, -.112, 0), .031, .006, K.glow((1, .95, .82), 40), (90, 0, 0))
    if k == 'horn': wh = K.paint((.88, .86, .78), .35, .5); lathe((0, 0, 0), [(.018, 0), (.026, .06), (.040, .13), (.085, .24), (.090, .245), (.080, .235), (.03, .12), (0, .05)], wh); bpy.context.view_layer.update(); q = [o for o in bpy.data.objects if o not in before and o is not e][-1]; q.rotation_euler = (math.pi / 2, 0, 0); q.location = (0, .02, .06); cyl((0, 0, 0), .014, .09, K.paint((.05, .05, .05), .4))
    if k == 'briefcase': L.case((0, 0, 0), 0, (.20, .12, .07), (.40, .11, .27))
    if k == 'bottle': g = K.glass((.45, .95, .85), .03); lathe((0, 0, -.12), [(0, 0), (.040, 0), (.042, .13), (.016, .18), (.015, .24), (0, .24)], g); box((0, -.040, -.05), (.06, .006, .07), K.paint((.85, .88, .80), .5), bevel=.002)
    if k == 'spoon': tube([[(0, 0, -.05), (0, -.004, .04), (0, 0, .10)]], .005, K.brass(.1, (.82, .80, .74))); ball((0, 0, .118), .020, K.brass(.1, (.82, .80, .74)), (.8, .35, 1.2))
    if k == 'case': L.case((0, 0, 0))
    if k == 'arm': rd = L.velvet((.40, .022, .024)); w = K.wax((.30, .01, .01)); tube([[(0, 0, .03), (.02, 0, .14), (.10, 0, .26)]], .046, rd); [ball((.115, 0, .29), .040, w), ball((.13, .0, .31), .018, K.paint((.8, .74, .6), .4))]; v, f, _ = R.S.hand('open'); v = v * R.S.V(1, 1, -1) + R.S.V(0, 0, -.02); U.mesh('h', (v.astype(np.float32) * R.S.V(1, 1, -1), f, None), K.cloth('knitted_fleece', (.85, .82, .72), .22, .5, grey=.55)); lathe((0, 0, -.0), [(.05, 0), (.052, .03)], br)
    if k == 'bucket': lathe((0, 0, -.30), [(0, 0), (.10, 0), (.145, .24), (.150, .25), (.140, .24), (.10, .02), (0, .02)], K.brass(.4, (.62, .62, .62))); cyl((0, 0, -.095), .132, .01, K.wax((.55, .16, .03))); tube([[(-.145, 0, -.06), (-.10, 0, .0), (0, 0, .02), (.10, 0, .0), (.145, 0, -.06)]], .006, br)
    if k == 'mint': box((0, 0, .02), (.045, .045, .014), K.paint((.05, .32, .18), .15, 1), (0, 20, 0), .006)
    if k == 'brush': box((0, 0, 0), (.05, .035, .16), L.wood(), bevel=.01); box((0, -.03, 0), (.045, .035, .15), K.wool((.75, .70, .55), 1.3), bevel=.004)
    if k == 'bowl': L.bowl((0, 0, 0))
    if k == 'redphone': d = K.paint((.46, .02, .02), .15, 1); tube([[(0, -.02, -.12), (0, -.035, 0), (0, -.02, .12)]], .019, d); [ball((0, .0, z), .036, d, (1, .7, 1)) for z in (-.12, .12)]; tube([[(0, .0, .15), (.03, .01, .26), (-.02, .0, .38), (.05, .02, .56)]], .006, d)
    if k == 'tray': cyl((0, 0, 0), .215, .012, K.brass(.1, (.80, .78, .74))); lathe((0, 0, .004), [(.200, 0), (.222, .018), (.216, .020), (.196, .004)], K.brass(.1, (.80, .78, .74))); [L.bowl((x, y, .006)) for x, y in ((-.10, -.03), (.10, -.05), (.01, .10))]
    if k == 'book': # open, held by the spine; the rabbit is on the cover
        cv, pg = K.cloth('rough_linen', (.62, .12, .08), .2, .6, grey=.6), K.paint((.92, .86, .72), .8, 0); wh = K.paint((.95, .90, .80), .6, 0)
        for sx in (-1, 1): m = Matrix.Translation((sx * .088, .016, 0)) @ Matrix.Rotation(sx * -14 * D, 4, 'Z'); q = box((0, 0, 0), (.180, .010, .240), cv, bevel=.004); q.matrix_world = m; q = box((0, 0, 0), (.166, .022, .222), pg, bevel=.006); q.matrix_world = m @ Matrix.Translation((0, .014, 0))
        m = Matrix.Translation((-.088, .009, 0)) @ Matrix.Rotation(14 * D, 4, 'Z'); [q.__setattr__('matrix_world', m @ Matrix.Translation(v) @ q.matrix_world) for v, q in (((0, 0, -.028), ball((0, 0, 0), .042, wh, (1, .12, 1.1))), ((0, 0, .036), ball((0, 0, 0), .030, wh, (1, .12, 1))), ((-.014, 0, .080), ball((0, 0, 0), .010, wh, (1, .3, 3))), ((.014, 0, .080), ball((0, 0, 0), .010, wh, (1, .3, 3)))) if bpy.context.view_layer.update() is None]
    if k == 'rabbit': L.rabbit((0, 0, -.30), .95)
    if k == 'towel': box((0, 0, 0), (.30, .24, .05), K.cloth('terry_cloth', (.95, .92, .84), .22, .8, grey=.6), bevel=.022)
    bpy.context.scene.collection.objects.link(e); out = [o for o in bpy.data.objects if o not in before and o is not e]
    for o in out:
        if o.parent is None or o.parent is e: o.parent = e
    return e, [o for o in out if o.type != 'EMPTY']
GRIP = dict(phone=(0, -.034, -.060, 0, 0, 0), cards=(0, -.03, -.075, 180, 0, 0), keys=(0, -.03, -.075, 0, 0, 0), cash=(0, -.055, -.060, 0, 0, 0), page=(0, -.02, -.10, 180, 0, 180), mic=(0, -.034, -.055, 0, 90, 0), glass=(0, -.034, -.055, 0, 90, 0), bottle=(0, -.036, -.055, 0, 90, 0), spoon=(0, -.03, -.055, 0, 90, 0), case=(0, -.03, -.075, 0, 0, 0), arm=(0, -.03, -.06, 0, 0, 0), mint=(0, -.02, -.095, 0, 0, 0), brush=(0, -.034, -.06, 0, 90, 90), bouquet=(0, -.034, -.055, 0, 90, 0))
def give(p, k, hand=1, at=None, rot=None, plumb=False):
    """Hands a prop to a puppet. plumb: it stays upright on the body instead of turning with the hand."""
    e, os = goods(k); g = GRIP.get(k, (0, -.03, -.06, 0, 0, 0)); h = p.give(k, [], None if plumb else hand, at or g[:3], rot or ((0, 0, 0) if plumb else g[3:])); e.parent = h; p.props[k] = os
    if plumb: p.plumb = getattr(p, 'plumb', []) + [(h, hand, V(at or (0, 0, 0)))]
    return h
_put = P.put
def put(p, st):
    _put(p, st)
    for h, i, o in getattr(p, 'plumb', []): h.location = V(st['arms'][i][2]) + V(st['arms'][i][3]) * .055 + o
P.put = put
# ---------------------------------------------------------------- gestures: what the arms do while a line is said
down = dict(aL=(.24, -.04, .62), aR=(-.24, -.04, .62), pL=RIGHT, pR=LEFT, hL='relaxed', hR='relaxed', fL=(0, 0, 0), fR=(0, 0, 0))
def aim(m, tgt, i):
    """A hand held out towards something in the room."""
    lx, ly = local(m, tgt); a = math.atan2(lx, -ly); a = max(-1.5, min(1.5, a)); i = 0 if a > 0 else 1; s = 1 if i == 0 else -1; c = 'LR'[i]; return {'a' + c: (s * .13 + .42 * S(a), -.42 * max(.15, C(a)), 1.04), 'p' + c: FLOOR, 'h' + c: 'point', 'f' + c: (S(a) * .8, -C(a) * .8, 0), 'e' + c: (s * .5, .1, .85)}
def local(m, tgt): x, y = tgt[0] - m[0], tgt[1] - m[1]; a = -m[2] * D; return x * C(a) - y * S(a), x * S(a) + y * C(a)
def gesture(g, p, m, t0, dur, tgt, rnd):
    """Returns (opening pose, keys, props)."""
    a, b = t0 + .1, t0 + dur; o = dict(down); k = []; sh = ()
    beat = lambda n, f: [(a + (b - a) * (i + .5) / n, f(i)) for i in range(n)]
    if g == 'none':
        if rnd.random() < .55 and dur > 1.4: h = 'LR'[rnd.random() < .5]; s = 1 if h == 'L' else -1; q = a + dur * rnd.uniform(.15, .4); k = [(q, {'a' + h: (s * rnd.uniform(.12, .22), -rnd.uniform(.26, .36), rnd.uniform(.88, .98)), 'p' + h: (-s * .6, -.3, .8), 'h' + h: 'open'}), (b - .25, {'a' + h: down['a' + h], 'p' + h: down['p' + h], 'h' + h: 'relaxed'})]
    elif g == 'phone': o.update(aR=(-.185, -.10, 1.20), hR='grip', pR=LEFT, fR=(.1, .1, 1.4), eR=(-.6, -.05, .85)); give(p, 'phone'); sh = ('phone',); k = [(a + dur * .28, dict(aR=(-.16, -.34, .84), pR=(.4, 0, 1), fR=(0, 0, 0)))]
    elif g == 'shrug': k = [(a, dict(aL=(.36, -.26, .98), aR=(-.36, -.26, .98), pL=UP, pR=UP, hL='open', hR='open', fL=(.4, -.3, .1), fR=(-.4, -.3, .1), body=(-4, 0, 0))), (a + dur * .35, dict(aL=(.30, -.32, 1.06), aR=(-.30, -.32, 1.02))), (a + dur * .62, dict(aL=(.42, -.22, 1.02), aR=(-.40, -.22, 1.06), body=(-7, 3, 0)))]
    elif g == 'cards': o.update(aL=(.07, -.30, .93), hL='grip', pL=IN, fL=(0, 0, 1.3), aR=(-.08, -.28, .86), hR='relaxed', pR=UP); give(p, 'cards', 0); sh = ('cards',); k = [(a + dur * .5, dict(aR=(-.02, -.31, 1.02), hR='point', pR=IN, fR=(.2, 0, .9))), (a + dur * .8, dict(aR=(-.10, -.30, .90)))]
    elif g == 'wring': o.update(aL=(.07, -.30, .90), aR=(-.07, -.31, .92), pL=IN, pR=IN); k = beat(max(2, int(dur / .55)), lambda i: dict(aL=(.06 + .03 * (i % 2), -.30, .88 + .05 * (i % 2)), aR=(-.09 + .03 * (i % 2), -.31, .94 - .05 * (i % 2))))
    elif g == 'heart': k = [(a + .1, dict(aL=(.02, -.19, .98), pL=IN, hL='open', fL=(-.8, 0, .3)))]
    elif g == 'palm': k = [(a, dict(aR=(-.15, -.40, .98), pR=OUT, hR='open', fR=(0, 0, 1.1), body=(3, 0, 0))), (a + dur * .5, dict(aR=(-.17, -.42, .92), pR=FLOOR, fR=(0, -.4, .2))), (b, dict(aR=(-.16, -.34, .88)))]
    elif g == 'arm': o.update(aL=(.24, -.40, 1.20), pL=OUT, hL='flat', fL=(0, -.2, 1.2), aR=(-.24, -.38, 1.16), pR=OUT, hR='flat', fR=(0, -.2, 1.2)); k = [(a + .5, dict(aR=(-.16, -.34, 1.26), pR=RIGHT, hR='open', fR=(.3, 0, 1.4), aL=(.02, -.33, 1.06), hL='point', pL=IN)), (a + 1.6, dict(aR=(-.20, -.36, 1.30), pR=LEFT)), (b - .4, dict(aL=(.22, -.40, 1.16), pL=OUT, hL='flat'))]
    elif g == 'clutch': o.update(aL=(.08, -.27, 1.00), aR=(-.08, -.28, .97), pL=IN, pR=IN, hL='claw', hR='claw', sink=.03)
    elif g.startswith('point'): t = tgt(g[6:]); q = aim(m, t, 1); k = [(a, dict(q, body=(4, 0, 0))), (a + min(1.6, dur * .7), {n: down[n] for n in q if n in down})]
    elif g == 'bow': k = [(a, dict(body=(22, 0, 0), aR=(-.02, -.24, .84), pR=IN, look=(0, 6, 0))), (a + min(1.1, dur * .5), dict(body=(3, 0, 0))), (a + min(1.6, dur * .6), dict(aR=(-.20, -.38, .92), pR=UP, hR='open', fR=(0, -.6, .1)))]
    elif g == 'up': k = [(a, dict(aL=(.30, -.32, 1.18), aR=(-.29, -.32, 1.18), hL='open', hR='open', pL=OUT, pR=OUT, fL=(.1, 0, 1.4), fR=(-.1, 0, 1.4), body=(-6, 0, 0))), (a + dur * .5, dict(aL=(.36, -.28, 1.08), aR=(-.34, -.28, 1.10), body=(-2, 3, 0)))]
    elif g == 'hugcase': give(p, 'case', 0, (.0, -.235, 1.06), (0, 0, 0)); h = p.props['case'][0].parent; q = h.parent; q.parent = p.body; o.update(aL=(.10, -.33, .92), aR=(-.12, -.34, .84), pL=(-1, .5, 0), pR=(1, .5, 0), hL='flat', hR='flat', fL=(-.9, 0, 0), fR=(.9, 0, 0)); sh = ('case',); k = [(a + .4, dict(nod=(-2, 0, -9), body=(1, 3, 0))), (a + dur * .6, dict(nod=(-5, 4, 14), body=(2, -4, 0)))]
    elif g == 'wavearm': give(p, 'arm', 1); sh = ('arm',); o.update(aR=(-.34, -.28, .98), hR='grip', pR=OUT, fR=(0, 0, 1.6), aL=(.18, -.22, .84)); k = [(.2 + i * .25, dict(aR=(-.42 if i % 2 else -.28, -.30, 1.02), fR=(-.6 if i % 2 else .3, 0, 1.6))) for i in range(24)]
    elif g == 'holdarm': give(p, 'arm', 1, (-.06, -.05, -.05), (0, 70, 90)); sh = ('arm',); o.update(aL=(.13, -.30, .84), aR=(-.10, -.30, .82), pL=UP, pR=UP, hL='open', hR='open')
    elif g == 'salute': k = [(a + dur * .3, dict(aR=(-.19, -.12, 1.22), eR=(-.8, .05, 1.05), fR=(.9, -.1, .5), pR=FLOOR, hR='flat', body=(-3, 0, 0))), (b + .1, dict(aR=down['aR'], fR=(0, 0, 0), pR=LEFT, hR='relaxed'))]
    elif g == 'badge': k = [(a + .1, dict(aL=(.07, -.21, .98), pL=IN, hL='point', fL=(-.2, 0, .8))), (a + dur * .6, dict(aL=(.10, -.20, 1.01)))]
    elif g == 'mop': o.update(aL=(.29, -.31, .98), aR=(.25, -.32, .78), pL=RIGHT, pR=LEFT, hL='grip', hR='grip'); give(p, 'mop', 1, (.05, -.02, .06), (4, 13, 0), plumb=True); sh = ('mop',); k = beat(max(2, int(dur / .5)), lambda i: dict(aL=(.29 + .03 * (-1) ** i, -.31, .98), aR=(.25 + .04 * (-1) ** i, -.32, .78), body=(4, 3 * (-1) ** i, 4 * (-1) ** i)))
    elif g == 'hidearm': o.update(aR=(-.16, .06, .74), pR=IN, eR=(-.5, .3, .8), aL=(-.02, -.20, .84), pL=IN); k = [(a + dur * .5, dict(aR=(-.10, -.26, .92), pR=IN, eR=(-.42, .2, .75), aL=(.02, -.28, .96), hL='relaxed'))]
    elif g == 'beckon': k = [(a + i * .34, dict(aR=(-.14, -.36, 1.00), pR=IN if i % 2 else UP, hR='claw' if i % 2 else 'open', fR=(.1, -.2, 1.0 if i % 2 else .5))) for i in range(6)]
    elif g == 'read': give(p, 'page', 1, (.09, -.02, -.10)); sh = ('page',); o.update(aL=(.09, -.31, .92), aR=(-.10, -.31, .92), pL=RIGHT, pR=LEFT, hL='relaxed', hR='relaxed', fL=(0, 0, .8), fR=(0, 0, .8), look=(0, -16, 0))
    elif g == 'hush': k = [(max(.05, a - .2), dict(aR=(-.05, -.27, 1.06), pR=RIGHT, hR='point', fR=(.25, .05, 1.8), eR=(-.45, 0, .72)))]
    elif g == 'clasp': k = [(a, dict(aL=(.03, -.26, 1.00), aR=(-.03, -.27, .98), pL=RIGHT, pR=LEFT, hL='relaxed', hR='relaxed', fL=(-.2, 0, .8), fR=(.2, 0, .8)))]
    elif g == 'mint': give(p, 'mint'); sh = ('mint',); o.update(aR=(-.10, -.34, 1.03), pR=IN, hR='claw', fR=(0, 0, .8))
    elif g == 'keys': give(p, 'keys', 1, (0, -.02, -.02), plumb=True); sh = ('keys',); o.update(aR=(-.17, -.30, .86), hR='grip', pR=OUT); k = [(a + .05, dict(aR=(-.17, -.37, 1.10), fR=(0, 0, .3)))] + beat(3, lambda i: dict(aR=(-.17 + .02 * (-1) ** i, -.37, 1.09)))
    elif g == 'bouquet': give(p, 'bouquet', 1, (.03, -.02, .02), plumb=True); sh = ('bouquet',); o.update(aL=(.04, -.27, .84), aR=(-.04, -.28, .84), pL=RIGHT, pR=LEFT, hL='grip', hR='grip')
    elif g == 'mic': give(p, 'mic', 1, (0, -.01, .0), (28, 0, 0), plumb=True); sh = ('mic',); o.update(aR=(-.04, -.28, 1.02), hR='grip', pR=LEFT, fR=(.2, 0, .3), eR=(-.5, 0, .8)); k = [(a + .1, dict(aL=(.36, -.26, 1.12), hL='open', pL=UP, fL=(.4, -.2, .4)))]
    elif g == 'handup': k = [(max(.05, a - .15), dict(aR=(-.24, -.10, 1.42), pR=OUT, hR='open', fR=(0, 0, 2), eR=(-.6, -.1, 1.1), body=(-3, 0, 0))), (a + min(1.5, dur * .8), dict(aR=(-.22, -.28, 1.02), fR=(0, 0, 1)))]
    elif g == 'welcome': k = [(a, dict(aL=(.40, -.24, 1.04), aR=(-.40, -.24, 1.04), pL=(-.4, -.6, .7), pR=(.4, -.6, .7), hL='open', hR='open', fL=(.5, -.3, .3), fR=(-.5, -.3, .3), body=(-4, 0, 0))), (a + dur * .5, dict(aL=(.24, -.36, .98), aR=(-.24, -.36, .98), body=(4, 0, 0)))]
    elif g == 'bucket': give(p, 'bucket', 1, (.09, 0, .02), plumb=True); sh = ('bucket',); o.update(aL=(.08, -.32, .82), aR=(-.09, -.32, .82), pL=IN, pR=IN, hL='grip', hR='grip', body=(-7, 0, 0), sink=.02)
    elif g == 'glass': give(p, 'glass', 1, (0, -.01, .02), plumb=True); sh = ('glass',); o.update(aR=(-.17, -.32, .96), hR='grip', pR=LEFT); k = [(b - .2, dict(aR=(-.19, -.34, .92)))]
    elif g == 'tumbler':
        give(p, 'tumbler', 1, (0, -.012, .0), plumb=True); sh = ('tumbler',); o.update(aR=(-.10, -.34, 1.00), hR='grip', pR=LEFT, fR=(.1, 0, .2), aL=(.06, -.28, .92), pL=UP, hL='relaxed')
        if p.who == 'visitor': k = [(a + dur * .55, dict(aR=(-.035, -.225, 1.10), nod=(9, 0, 0), eR=(-.55, .1, .85)))]
    elif g == 'sample': give(p, 'sample', 1, (0, -.012, .0), plumb=True); sh = ('sample',); o.update(aR=(-.15, -.35, 1.00), hR='grip', pR=LEFT); k = [(a + dur * .4, dict(aR=(-.13, -.38, 1.08))), (b, dict(aR=(-.12, -.32, 1.02)))]
    elif g == 'torch': give(p, 'torch', 1, (0, -.03, .0), plumb=True); sh = ('torch',); o.update(aR=(-.19, -.36, 1.10), hR='grip', pR=FLOOR, fR=(0, -.6, .1)); k = beat(3, lambda i: dict(aR=(-.19 + .03 * (-1) ** i, -.36, 1.10 + .02 * (i % 2))))
    elif g == 'horn': give(p, 'horn', 1, (0, -.03, .02), plumb=True); sh = ('horn',); o.update(aR=(-.03, -.30, 1.11), hR='grip', pR=LEFT, fR=(0, 0, .9), eR=(-.55, 0, .85))
    elif g == 'cash': give(p, 'cash', 1); sh = ('cash',); o.update(aR=(-.10, -.32, .96), hR='relaxed', pR=UP, aL=(.08, -.30, .92), pL=UP); k = [(a + dur * .4, dict(aR=(-.08, -.30, 1.04)))]
    elif g == 'count': give(p, 'cash', 0); sh = ('cash',); o.update(aL=(.06, -.30, .94), hL='relaxed', pL=UP, look=(0, -16, 0), aR=(-.04, -.31, 1.0), pR=FLOOR); k = [(a + i * .30, dict(aR=(-.02 if i % 2 else -.10, -.33, 1.0 + .03 * (i % 2)))) for i in range(int(dur / .3))]
    elif g == 'drive': o.update(aL=(.15, -.46, .84), aR=(-.15, -.46, .84), pL=FLOOR, pR=FLOOR, hL='grip', hR='grip'); k = beat(max(2, int(dur / .7)), lambda i: dict(aL=(.15, -.46, .84 + .03 * (-1) ** i), aR=(-.15, -.46, .84 - .03 * (-1) ** i)))
    elif g == 'drink': give(p, 'bottle', 1, (0, -.01, .02), plumb=True); sh = ('bottle',); o.update(aR=(-.05, -.24, 1.06), pR=LEFT, hR='grip', aL=(.15, -.46, .84), hL='grip', pL=FLOOR, nod=(12, 0, 0)); k = [(t0 - .05, dict(aR=(-.14, -.34, .96), nod=(0, 0, 0))), (a + dur * .55, dict(look=(-14, -14, 0), nod=(-8, -14, 0)))]
    elif g == 'press': k = [(a - .1 + i * .28, dict(aR=(-.24, -.40, .98 + .06 * (i % 4) - (.0 if i % 2 else .0)), hR='point', pR=FLOOR, fR=(-.1, -.8, .2), body=(4 if i % 2 else 7, 0, 0))) for i in range(int(dur / .28))]
    elif g == 'reach': o.update(aR=(-.2, -.38, .92), pR=UP, hR='open')
    elif g == 'bang': pass
    elif g == 'book': # held open in both hands, rabbit outwards
        give(p, 'book', 1, (.11, -.05, .05), (-24, 0, 0), plumb=True); sh = ('book',); o.update(aL=(.115, -.30, .93), aR=(-.115, -.30, .93), pL=IN, pR=IN, hL='relaxed', hR='relaxed', fL=(-.2, 0, .9), fR=(.2, 0, .9))
    elif g == 'tag': k = [(a, dict(aR=(.02, -.27, .93), pR=IN, hR='point', fR=(.5, 0, .7), nod=(-13, 6, 4), look=(6, -14, 0))), (a + dur * .62, dict(nod=(0, 0, 4), look=(0, 0, 0)))]
    elif g == 'tray': give(p, 'tray', 1, (0, -.02, .035), plumb=True); sh = ('tray',); o.update(aR=(-.30, -.27, 1.07), hR='flat', pR=UP, fR=(0, -1, .2), eR=(-.55, .1, .7), aL=(.20, -.26, .88), hL='open', pL=UP); k = [(a + i * .3, dict(aR=(-.30 + .025 * (-1) ** i, -.27, 1.07 + .012 * (i % 2)))) for i in range(int(dur / .3))]
    return o, k, sh
# ---------------------------------------------------------------- where people look
def target(place, m, who, look):
    mk = place['marks']; h = lambda w: (*mk[w][:2], (1.07 * U.CAST[w if w in U.CAST else 'dee']['tall'] + .22) + (mk[w][3] if len(mk[w]) > 3 and not isinstance(mk[w][3], str) else 0))
    f = lambda x, y, z: (m[0] + x * C(m[2] * D) - y * S(m[2] * D), m[1] + x * S(m[2] * D) + y * C(m[2] * D), z)
    if look in ('down', 'hands', 'soup', 'page', 'cash', 'arm', 'bed'): return dict(down=f(.05, -.45, .5), hands=f(0, -.40, .80), soup=f(0, -.42, .78), page=f(0, -.40, .95), cash=f(.0, -.45, .90), arm=f(-.3, -.35, .85), bed=place.get('bed', f(.3, -.6, .6)))[look]
    if look in ('front', 'wall'): return f(.02, -2.5, 1.28)
    if look in place: return place[look]
    w = {'marcusx': 'marcus', 'marcus2': 'marcus'}.get(look, look)
    if w in mk and w != who: return h(w)
    return dict(door=place.get('door'), right=f(-1.6, -.9, 1.2), lift=place.get('lift'), window=place.get('window'), cards=place.get('cards'), queue_=None, road=place.get('road'), queue=place.get('queue'), pool=place.get('pool')).get(look) or f(.5, -1.4, 1.25)
def gaze(p, m, t, far=1.):
    """Head and eyes towards a point: the head does most of it, the eyes finish."""
    lx, ly = local(m, t); yaw = math.degrees(math.atan2(lx, -ly)); eye = p.sz + .22 + m[3] if len(m) > 3 and not isinstance(m[3], str) else p.sz + .22; pit = math.degrees(math.atan2(t[2] - eye, max(.25, math.hypot(lx, ly)))); ny = max(-34, min(34, yaw * .52)) * far; np_ = max(-20, min(18, pit * .55)); return (np_, ny), (max(-26, min(26, yaw - ny)), max(-18, min(16, pit - np_)), 0)
def frame(m, side, dist, lens, h, aimz, roll=0, f=1.8, foc=None, dx=0): F = lambda x, y, z: (m[0] + x * C(m[2] * D) - y * S(m[2] * D), m[1] + x * S(m[2] * D) + y * C(m[2] * D), z); return G.camera(F(side, -dist, h), F(dx, 0, aimz), lens, f, foc or F(0, -.15, h), roll)
def keylight(pl, m, h, side, k=1.):
    q, w, g, b = KEY[pl]; q *= k * (.5 if pl == 'penthouse' and m[1] > 3 else 1); F = lambda x, y, z: (m[0] + x * C(m[2] * D) - y * S(m[2] * D), m[1] + x * S(m[2] * D) + y * C(m[2] * D), z); light('AREA', F(side * .75, -.95, h + .38), F(0, 0, h), 16 * q, w, .28); light('AREA', F(-side * (.45 if pl == 'van' else .8), -1.1 if pl == 'van' else -.3, h - .05), F(0, 0, h), (13 if pl == 'van' else 6.8) * q, g, .4); light('AREA', F(-side * .5, .8, h + .5), F(0, 0, h), 31 * q, b, .35)
def perform(who, place, m, mood, gest, look, b, t0=LEAD, extra=(), first=None, quiet=None, seed=0, says=None, show=None, **kw):
    """One puppet, one line. extra: more keys; first: anything set differently at the start."""
    p = actor(who); r = random.Random(b['id'] + who); br, ld, hd, qm, g, tr, pant = M[mood]; mo, env, dur = says or cut(b); t = target(place, m, who, look); (np_, ny), lk = gaze(p, m, t); L0 = p.d['lids']; lid = (max(-4, L0[0] + ld[0]), L0[1] + ld[1], L0[2] + ld[2]); o, k, sh = gesture(gest, p, m, t0, dur, lambda n: target(place, m, who, n), r)
    lo = {'look': o.pop('look', lk)}; turn0 = r.choice((-1, 1)); st = dict(at=(m[0], m[1], m[3] if len(m) > 3 and not isinstance(m[3], str) else 0), turn=m[2], nod=(np_ + hd[0] - 4, ny * .55 + turn0 * 5, hd[2] - turn0 * 4), brow=tuple(x * .5 for x in br), lid=(max(-4, lid[0] - 6), lid[1], lid[2]), body=(0, 0, 0), **lo); st.update({k_: v for k_, v in o.items()}); st.update(first or {}); keys = [(0, st), (max(.05, t0 - .18), dict(nod=(np_ + hd[0], ny + hd[1], hd[2]), brow=br, lid=lid))]
    # the head finds something new to do on every phrase
    gaps = [i / 24 for i in range(6, len(env) - 8) if env[i] < .10 and env[i + 1] >= .10] or [dur * .5]; last = 0; n = 0
    for q in gaps:
        if q - last < .7: continue
        last = q; n += 1; s = turn0 * (-1) ** n; keys.append((t0 + q - .05, dict(nod=(np_ + hd[0] + r.uniform(-4, 3), ny + s * r.uniform(1, 5), hd[2] * r.choice((1, 1, -.6)) + s * r.uniform(1, 5)), brow=(br[0] + r.uniform(-1, 4), br[1], br[2]), body=(r.uniform(-1, 4), s * r.uniform(0, 2.4), 0))))
    keys.append((t0 + dur + .05, dict(nod=(np_ + hd[0] - 1, ny, hd[2] * 1.2)))); bl = [t0 + q for q in gaps[1::2]] + [t0 + dur + .2] if mood not in ('terror', 'panic', 'eerie', 'bridal', 'shock') else []
    pf = P.Perf(p, keys + k + list(extra), [(t0, mo, env)], quiet or qm, kw.pop('g', g), kw.pop('tr', tr), kw.pop('pant', pant), bl, stare=mood in ('eerie', 'eerie2', 'bridal', 'terror', 'hungry'), seed=seed, show=sh if show is None else show, **kw); return p, pf
def bystander(who, place, m, look, t=0, mood=None, first=None, seed=0):
    p = actor(who); (a, y), lk = gaze(p, m, target(place, m, who, look)); mood = mood or dict(marcus='scared', dee='uneasy', rosalind='smug', toby='worried', dennis='polite', halloran='haunted').get(base(who), 'eerie'); br, ld, hd, qm, g, tr, pant = M[mood]; L0 = p.d['lids']; POSE = dict(marcus=dict(aL=(.09, -.28, .98), aR=(-.08, -.29, .95), pL=IN, pR=IN, hL='claw', hR='claw'), rosalind=dict(aL=(.08, -.24, .84), pL=IN, aR=(-.16, -.20, .74)), toby=dict(aL=(.07, -.28, .84), aR=(-.06, -.28, .88), pL=IN, pR=IN), dennis=dict(aL=(.07, -.28, .84), aR=(-.06, -.28, .88), pL=IN, pR=IN)).get(base(who), {})
    return p, P.Perf(p, [(0, {**down, **POSE, **dict(at=(m[0], m[1], m[3] if len(m) > 3 and not isinstance(m[3], str) else 0), turn=m[2], nod=(a + hd[0], y, hd[2]), look=lk, brow=br, lid=(max(-4, L0[0] + ld[0]), L0[1] + ld[1], L0[2] + ld[2])), **(first or {})})], quiet=qm, gest=0, trem=tr * .5, pant=pant, seed=seed)
PRESENT = json.loads((HERE / 'render' / 'present.json').read_text()); NOW = ['']
def there(w): p = PRESENT.get(NOW[0]); return p is None or w not in ('dee', 'marcus', 'toby', 'rosalind', 'kid', 'halloran', 'dennis') or w in p
HERO = dict(open=['dee', 'marcus', 'rosalind', 'toby'], sleeve=['dee', 'marcus', 'rosalind', 'toby'], dark=['dee', 'marcus', 'rosalind', 'toby'], stairs=['marcus', 'toby', 'dee'], room=['dee', 'marcus', 'rosalind', 'toby'], knock=['dee', 'marcus', 'rosalind', 'toby'], later=['dee', 'marcus', 'rosalind', 'toby'], bite=['dee', 'marcus', 'rosalind', 'toby'], close=['dee', 'marcus', 'rosalind', 'toby'], money=['dee', 'marcus', 'rosalind'], secret=['dee', 'marcus', 'rosalind'], hall=['dee', 'marcus', 'rosalind', 'toby'])
for _n in ('arm', 'take', 'walter', 'down', 'laundry', 'badges', 'dayoff', 'towels', 'pent', 'truth', 'lie', 'hangup'): HERO[_n] = ['dee', 'marcus', 'rosalind']
for _n in ('split', 'wed', 'song', 'object', 'cancel', 'cold', 'reveal', 'blame', 'none', 'due_t', 'due_m', 'both', 'spa', 'grab', 'dive', 'lost', 'last', 'desk', 'dry', 'leave', 'tie'): HERO[_n] = ['dee', 'marcus', 'rosalind', 'toby']
for _n in ('badges', 'dayoff'): HERO[_n] = HERO[_n] + ['presser']
HERO.update(six=['mom', 'dad'], asleep=['mom', 'dad'], refuse=['mom', 'dad'], bye=['mom', 'dad', 'kid'], plus=['bride'], brk=['chef', 'toby'], offday=['pruitt', 'chef', 'presser'], paid=['halloran'])
HERO['in'] = ['dee', 'marcus', 'rosalind', 'toby', 'halloran']
def others(place, sh, who, cam, node, look, listen=False):
    """The rest of the company, where the lens would see them and they are not in its way."""
    m = place['marks']; me = V(m[who][:2]); c = V(cam.location[:2]); fwd = (me - c).normalized(); d0 = (me - c).length
    for w in HERO.get(node, []):
        if w == who or w not in m or base(who) == w or not there(w): continue
        q = V(m[w][:2]); r = q - c; dep = r.dot(fwd); lat = abs(r.x * fwd.y - r.y * fwd.x)
        if dep < d0 * .80 or lat / max(dep, .1) > .52 or (dep < d0 + .22 and lat < .36) or lat < .20: continue
        sh.still.append(bystander(w, place, m[w], who, seed=3))
    if node in CROWDED and NOW[0] not in ALONE: # two hundred people have to be standing somewhere
        spots = []
        for x, y, t in QUEUE:
            r = V((x, y)) - c; dep = r.dot(fwd); lat = abs(r.x * fwd.y - r.y * fwd.x)
            if dep > d0 + .75 and lat / dep < .62 and all((V((x, y)) - V(q.root.location[:2])).length > .42 for q, _ in sh.still): spots.append((x, y, t))
        if spots: guests(place, spots, sh=sh, cases=.6, seed=9)
CROWDED = ('last', 'desk', 'dry', 'paid', 'check', 'pass', 'caught', 'back_t', 'back_m', 'waited', 'locked', 'w_ros', 'w_toby', 'w_marcus', 'push', 'six', 'bye', 'clean', 'giveback', 'refuse', 'send', 'wait', 'keeper', 'stay'); ALONE = [b['id'] for n, k in (('desk', 'leaving'), ('dry', 'threedays')) for q in [STORY['nodes'][n]['beats']] for b in q[[x.get('act') for x in q].index(k):]]
# ---------------------------------------------------------------- a line, simply shot
def single(b, place, size='cu', who=None, m=None, look=None, sh=None, side=None, crowd=True, **kw):
    who = who or b['who']; pl = b['set']; m = m or place['marks'].get(who) or place['marks'][base(who)]; mo, env, dur = cut(b); t0 = LEAD; sh = sh or Shot(t0 + dur + TAIL, place); p, pf = perform(who, place, m, b['mood'], b['gest'], look or b['look'], b, t0, **kw); sh.cast.append((p, pf)); r = random.Random(b['id']); lx, ly = local(m, target(place, m, who, look or b['look'])); s = side or (1 if lx > .12 else -1 if lx < -.12 else r.choice((-1, 1))); h = p.sz + .22 + (m[3] if len(m) > 3 and not isinstance(m[3], str) else 0); big = 1.12 if base(who) in ('chef',) else 1.04 if base(who) in ('marcus', 'dennis') else 1.; ges = b['gest'] in ('mic', 'keys', 'heart', 'palm', 'wring', 'read', 'hush', 'up', 'reach', 'badge', 'salute', 'clutch', 'mint', 'cash', 'glass', 'hugcase', 'bouquet', 'holdarm', 'hidearm', 'wavearm', 'book', 'tag', 'tray') or b['gest'].startswith('point')
    if size == 'cu': c = frame(m, s * r.uniform(.18, .34), (1.86 if ges else r.uniform(1.50, 1.62)) * big, 52 if ges else 58, h - .05, h - (.17 if ges else .075) - (.02 if big > 1.1 else 0), r.uniform(-1.4, 1.4))
    else: c = frame(m, s * r.uniform(.35, .55), 2.5 * big, 44, h - .02, h - .33, r.uniform(-1.4, 1.4), 2.2)
    keylight(pl, m, h, s if pl not in ('dining',) else r.choice((-1, 1)), 1 if size == 'cu' else 1.25)
    if crowd: others(place, sh, who, c, b['node'], b['look'])
    return sh
exec((Path(__file__).resolve().parent / 'moments.py').read_text())
exec((Path(__file__).resolve().parent / 'moments2.py').read_text())
exec((Path(__file__).resolve().parent / 'moments3.py').read_text())
exec((Path(__file__).resolve().parent / 'moments4.py').read_text())
# where people stand who are only on a set in one scene
SPOTS = dict(lobbydark=dict(dennis=(.45, 1.65, -20), halloranx=(.45, 2.2, -10)), corridor=dict(kid=(.02, 1.30, -6), pruitt=(.18, 1.75, -10), rosalindx=(-.30, 1.75, 14)), corridor4=dict(pruitt=(.20, 2.30, -6), deex=(-.25, 2.90, 4), marcusx=(.30, 3.00, -6), rosalindx=(-.70, 3.20, 10), tobyx=(.72, 3.30, -12), guest=(-.32, 2.5, 8)), lift=dict(visitor=(-.30, -.20, 14), deex=(-.02, 1.62, 0)), laundry=dict(visitor=(-.86, 1.30, 22)), dining=dict(visitor=(-1.70, 2.26, 24), deex=(-.05, 2.14, 0), rosalindx=(.92, 2.14, -6)), nursery=dict(visitor=(-.72, .95, 16)))
def stage(i):
    """The whole of it: a beat's id in, a Shot out."""
    AC.clear(); L.FLOW.clear(); NOW[0] = i; b = dict(BEATS[i]) if i in BEATS else dict(ASKS[i], id=i); STAFF[0] = b.get('node', ''); pn = b.get('set'); fn = SPECIAL.get(i) or SPECIAL.get(b.get('act') or b.get('shot')); pn = 'miami' if b.get('node') == 'miami' else PLACE.get(i, PLACE.get(b.get('act') or b.get('shot'), pn)); b['set'] = pn; HOME[0] = pn == 'home' and STAFF[0] != 'stagehome'; place = L.cardset(b['who']) if pn == 'cardset' else getattr(L, pn)(); place['name'] = pn; place['flow'] = list(L.FLOW); place['marks'] = {**SPOTS.get(pn, {}), **place.get('marks', {})}
    sh = fn(b, place) if fn else single(b, place, 'med' if b['shot'] == 'med' else 'cu'); sh.id = i; return sh
