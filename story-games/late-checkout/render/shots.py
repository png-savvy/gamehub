"""The shots. blender -b --factory-startup -P shots.py -- name [width] [spp]"""
import sys, math; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy, puppets as U, stage as G, craft as K, sets as Z
def gang():
    """The four of them mid-argument in the lobby. Returns them by name."""
    dee = U.Puppet('dee', (-.52, 2.05, 0), 34, mouths=('sad',), arms=(((.27, -.02, .87), (.13, -.27, .97), 'open', (0, .5, 1)), ((-.25, .02, .84), (-.13, -.22, .84), 'relaxed', (0, 1, 0)))); dee.look(-6, 0); dee.nod(2, 8, 4); dee.lid(32, -38, 6); dee.brow(5, 13)
    mar = U.Puppet('marcus', (.52, 2.15, 0), -26, mouths=('grit',), arms=(((.40, -.06, .92), (.42, -.33, 1.13), 'open', (0, -1, .2)), ((-.40, -.06, .92), (-.40, -.33, 1.15), 'open', (0, -1, .2)))); mar.look(-13, 1); mar.nod(3, -18, -4); mar.lid(56, -52, 8); mar.brow(9, 16)
    ros = U.Puppet('rosalind', (-1.12, 1.25, 0), 52, mouths=('smile',), arms=(((.23, -.03, .73), (.10, -.21, .78), 'grip', (-1, 0, 0)), ((-.24, -.02, .74), (-.15, -.23, .93), 'claw', (0, .4, 1)))); ros.look(9, 3); ros.nod(3, 8, 5); ros.brow(3, 2, 6)
    tob = U.Puppet('toby', (1.28, 1.35, 0), -44, mouths=('sad',), arms=(((.27, .02, .86), (.09, -.21, .83), 'grip', (0, 1, 0)), ((-.25, .02, .86), (-.02, -.23, .87), 'relaxed', (0, 1, 0)))); tob.look(-24, -8); tob.nod(-6, -4, -6); tob.brow(6, 18); tob.lid(38, -36, 12)
    K_ = K.cloth('rough_linen', (.95, .92, .84), .2, .6, grey=.5, stain=((-.07, -.235, .85), .035)); import sculpt as S; tob.part('bandage', lambda P: S.cap(P, (-.20, -.055, .862), (-.075, -.185, .868), .056) + .003 * U.np.sin(P[..., 0] * 260 + P[..., 2] * 90), K_, (-.30, -.30, .76), (.02, .02, .98), .004)
    return dict(dee=dee, marcus=mar, rosalind=ros, toby=tob)
def knocker(*m):
    man = U.Puppet('halloran', (-.22, 6.50, 0), 4, mouths=m or ('scream',), arms=(((.36, -.06, 1.05), (.27, -.36, 1.38), 'flat', (0, -1, .1)), ((-.36, -.04, 1.05), (-.27, -.36, 1.34), 'flat', (0, -1, .1)))); man.lid(54, -52, 12); man.brow(12, 24); man.nod(4); G.splat((-.46, 6.07, 1.52), .085, 5, (.8, 1.6), (90, 0, 0), 6); return man
def lobby_light():
    G.light('SPOT', (-1.0, -1.5, 2.5), (.05, 1.8, 1.05), 330, (1, .72, .43), .16, 40, .9); G.light('AREA', (-.2, 4.0, 3.0), (0, 1.8, 1.0), 85, (.36, .60, 1), .8); G.light('AREA', (-3.0, 1.0, 1.6), (-.6, 1.8, 1.1), 24, (.16, .85, .48), .6); G.light('AREA', (3.1, 0, .6), (.8, 1.6, 1.1), 9, (1, .36, .20), .6)
def lobby():
    G.reset((.004, .006, .010)); Z.lobby(.0, 1.7); gang(); knocker(); lobby_light(); G.camera((.62, -1.95, 2.12), (-.02, 2.6, .98), 30, 2.0, (0, 1.75, 1.3), -2.5); G.develop(.25)
def corridor(l=1.0, d=None):
    G.reset((.002, .004, .005)); pap = Z.damask((.12, .30, .22)); W, H, L = 1.18, 2.7, 13; G.box((0, L / 2 - 1.5, -.05), (W * 2, L, .1), Z.carpet((.26, .02, .025), scale=.52), bevel=0); G.box((0, L / 2 - 1.5, H + .05), (W * 2, L, .1), K.paint((.34, .29, .20), .8, 0), bevel=0)
    Z.wall((-W, -1.5), (-W, L - 1.5), H, pap, .85, -1); Z.wall((W, -1.5), (W, L - 1.5), H, pap, .85, 1); G.box((0, L - 1.5, H / 2), (W * 2, .1, H), Z.wood((.2, .12, .08)), bevel=0); br = K.brass(.3)
    for i in range(6):
        for s in (-1, 1):
            y = .75 + i * 2.05 + (s > 0) * .25; X = s * (W - .005); G.box((X, y, 1.03), (.10, .86, 2.06), Z.wood((.30, .17, .10))); G.box((X - s * .035, y, 1.0), (.07, .74, 1.98), Z.wood((.58, .32, .19)), bevel=.01)
            for z, h in ((.52, .60), (1.42, .86)): G.box((X - s * .072, y, z), (.02, .52, h), Z.wood((.44, .24, .14)), bevel=.012)
            G.ball((X - s * .105, y + .29 * s, .98), .034, br); G.word(str(301 + i * 2 + (s > 0)), (X - s * .078, y, 1.72 + .26), .10, br, -90 * s, extrude=.006)
            if i < 5: Z.sconce((s * W, y + 1.05, 1.66), (-s, 0), (0 if (i, s) in ((0, -1), (2, 1), (3, -1), (3, 1)) else 1.0) * l * (.55 if i == 0 else 1))
    G.light('AREA', (0, L - 2.2, 2.3), (0, 4, .6), 60, (.12, .75, .38), .7)
def dennis():
    corridor(); d = U.Puppet('dennis', (-.12, 1.35, 0), 6, mouths=('grin',), arms=(((.33, .03, .82), (.47, -.06, .98), 'grip', (-.3, -1, 0)), ((-.30, -.03, .84), (-.14, -.33, .99), 'open', (0, .3, 1)))); d.look(0, -2, -5); d.nod(-3, 4, 11); d.lid(36, -30, 5); d.brow(8, 9); Z.trolley((.62, 1.75, 0), 78)
    G.light('AREA', (-.75, -.7, 1.75), (-.1, 1.2, 1.36), 34, (1, .74, .46), .30); G.light('AREA', (.6, -.6, .35), (-.1, 1.2, 1.3), 7, (.35, 1, .55), .3); G.light('AREA', (.9, 2.6, 2.3), (0, 1.4, 1.4), 26, (.18, .9, .50), .5); G.splat((-.45, .55, .012), .20, 3, (1, .7)); G.camera((-.22, -1.10, 1.02), (.12, 1.35, 1.16), 38, 1.8, (-.12, 1.2, 1.38), 2); G.develop(.35)
def ask():
    corridor(); d = U.Puppet('dennis', (.28, 1.25, 0), -14, mouths=('smile',), arms=(((.30, -.02, .84), (.09, -.31, .97), 'relaxed', (0, .3, 1)), ((-.30, -.02, .84), (-.09, -.31, .95), 'relaxed', (0, .3, 1)))); d.look(0, 3, -5); d.nod(-7, 0, 11); d.lid(38, -32, 12); d.brow(12, 25); Z.trolley((-.42, 2.2, 0), 96)
    G.light('AREA', (-.55, -.4, 1.75), (.28, 1.1, 1.36), 34, (1, .74, .46), .30); G.light('AREA', (.9, .2, .35), (.28, 1.1, 1.3), 7, (.35, 1, .55), .3); G.light('AREA', (.9, 2.6, 2.3), (.2, 1.4, 1.4), 26, (.18, .9, .50), .5); G.camera((-.18, -.62, 1.16), (-.12, 1.35, 1.18), 36, 1.8, (.25, 1.05, 1.38), 1); G.develop(.35)
def lift():
    G.reset((.003, .005, .007)); br, bd = K.brass(.25), K.brass(.7, (.45, .30, .12)); pap = Z.damask((.15, .28, .22)); G.box((0, 0, -.05), (7, 5, .1), Z.checker(), bevel=0); W, H, D = 1.18, 2.25, 1.75
    Z.wall((-3.4, 1.2), (-W - .22, 1.2), 3.4, pap, facing=-1); Z.wall((W + .22, 1.2), (3.4, 1.2), 3.4, pap, facing=-1); G.box((0, 1.25, 2.95), (2.9, .1, 1.1), pap, bevel=0)
    for s in (-1, 1): G.box((s * (W + .11), 1.17, 1.2), (.22, .16, 2.4), bd, bevel=.02); G.box((s * (W + .06), 1.10, 1.2), (.035, .06, 2.4), br, bevel=.008); G.box((s * (W + .16), 1.10, 1.2), (.035, .06, 2.4), br, bevel=.008); G.box((s * (W + .02), 1.36, H / 2), (.34, .045, H), br, bevel=.004)
    G.box((0, 1.17, 2.40), (W * 2 + .44, .18, .22), bd, bevel=.02); n = 13
    G.tube([[(.50 * math.cos(a), 1.07, 2.56 + .50 * math.sin(a)) for a in (math.pi * i / 24 for i in range(25))]], .017, br); [G.box((.41 * math.cos(math.pi * i / 6), 1.075, 2.56 + .41 * math.sin(math.pi * i / 6)), (.016, .02, .07), br, (0, 90 - 30 * i, 0), 0) for i in range(7)]; G.tube([[(0, 1.05, 2.56), (-.22, 1.05, 2.56 + .30)]], .012, K.paint((.5, .02, .02), .3)); G.ball((0, 1.06, 2.56), .035, br)
    fl = K.cloth('brown_leather', (.30, .05, .04), .5); G.box((0, 1.3 + D / 2, -.04), (W * 2, D, .1), Z.carpet((.10, .16, .13), scale=.3), bevel=0); pan = Z.wood((.62, .36, .20)); G.box((0, 1.3 + D, H / 2), (W * 2, .05, H), pan, bevel=0); [G.box((s * W, 1.3 + D / 2, H / 2), (.05, D, H), pan, bevel=0) for s in (-1, 1)]; G.box((0, 1.3 + D / 2, H), (W * 2, D, .05), K.paint((.5, .42, .28), .5), bevel=0); G.box((0, 1.3 + D * .5, H - .035), (.9, .7, .03), K.glow((.95, .95, .62), 4), bevel=0); G.light('AREA', (0, 1.3 + D * .5, H - .07), (0, 1.3 + D * .5, 0), 62, (.92, .92, .55), .7); G.tube([[(-W + .08, 1.5, .92), (-W + .08, 2.95, .92), (W - .08, 2.95, .92), (W - .08, 1.5, .92)]], .022, br)
    at = [(-.80, 2.62), (-.28, 2.72), (.26, 2.66), (.78, 2.70), (-.55, 2.12), (.02, 2.18), (.58, 2.10), (-.86, 1.70), (.88, 1.66)]
    for i, (x, y) in enumerate(at):
        w = U.guest(20 + i, i not in (1, 5, 7)); T = U.CAST[w]['tall']; p = U.Puppet(w, (x, y, 0), 180 + (-6 + 5 * (i % 3)), mouths=('grin' if i == 5 else 'rest',), arms=(((U.CAST[w]['shoulders'] + .05, .03, .82 * T), (U.CAST[w]['shoulders'] + .04, -.02, .60 * T), 'relaxed', (-1, 0, 0)), ((-U.CAST[w]['shoulders'] - .05, .03, .82 * T), (-U.CAST[w]['shoulders'] - .04, -.02, .60 * T), 'relaxed', (1, 0, 0))))
        if i == 5: p.nod(-4, 142, 10); p.look(14, -4); p.lid(48, -44, 0)
        else: p.nod(-9 + 4 * (i % 2), 6 * ((i % 3) - 1), 5 * ((i % 4) - 1.5))
    dee = U.Puppet('dee', (-1.02, -.55, 0), 168, mouths=('rest',)); dee.nod(0, 12); tob = U.Puppet('toby', (1.12, -.40, 0), -164, mouths=('rest',)); tob.nod(-6, -10)
    G.splat((.24, .55, .0), .34, 8, (.8, 1.0)); [G.splat((.12 + .05 * (i % 2), .95 + i * .24, .012 if i > 1 else 0), .10, 9 + i, (.55, 1.9), drops=5) for i in range(5)]; [G.splat((x, 3.02, q), r, k, (.8, 1.5), (90, 0, 0), 7) for x, q, r, k in ((.55, 1.70, .13, 2), (-.62, 1.78, .09, 5), (.05, 1.86, .06, 6))]; G.splat((W - .03 + .10, 1.085, 1.18), .07, 4, (.8, 1.5), (90, 0, 0), 5); G.light('AREA', (-2.4, -1.4, 2.6), (-.5, .6, .6), 26, (.20, .75, .48), .8); G.light('AREA', (2.6, -1.0, 2.4), (.9, .3, 1), 26, (.32, .50, 1), .6); G.light('SPOT', (.5, -.6, 1.75), (.02, 2.1, 1.36), 34, (.85, 1, .75), .08, 17, .8); G.camera((.10, -3.0, 1.52), (.02, 1.9, 1.10), 33, 2.2, (0, 1.9, 1.3), -1.5); G.develop(.35)
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; globals()[a[0]](); w = int(a[1]) if len(a) > 1 else 1600; G.shoot(G.OUT / f'{a[0]}.png', w, round(w * 9 / 16), int(a[2]) if len(a) > 2 else 96, float(a[3]) if len(a) > 3 else 0)
