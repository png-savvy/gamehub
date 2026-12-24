"""A photograph of some of the cast, side by side. blender -b --factory-startup -P lineup.py -- out_folder width spp name puppet[:mouth] ..."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent))
import troupe as R, puppets as U, perform as P, stage as G, craft as K, bpy
a = sys.argv[sys.argv.index('--') + 1:]; ws = [q.split(':') for q in a[4:]]; n = len(ws); G.reset((.02, .022, .03)); G.box((0, 0, -.05), (9, 6, .1), K.paint((.10, .09, .10), .8, 0), bevel=0)
for i, w in enumerate(ws):
    x = (i - (n - 1) / 2) * .62; w[0].startswith('guest2') and U.guest(int(w[0][5:])); p = R.Actor(w[0]); pf = P.Perf(p, [(0, dict(at=(x, 0, 0), turn=-x * 9, nod=(-3, 0, 4 * (-1) ** i)))], quiet=w[1] if len(w) > 1 else 'rest'); P.put(p, pf.state(0))
G.light('AREA', (-1.8, -2.4, 2.4), (0, 0, 1), 110, (1, .82, .62), .7); G.light('AREA', (2.4, -1.4, 1.4), (0, 0, 1), 36, (.35, .6, 1), .9); G.light('AREA', (.5, 1.8, 2.2), (0, 0, 1), 80, (.6, .8, 1), .6)
d = max(2.4, n * .95); G.camera((.1, -d * 1.15 - .4, 1.15), (0, 0, .78), 42, 5.6); w = int(a[1]); G.shoot(Path(a[0]) / (a[3] + '.png'), w, round(w * .62), int(a[2])); print('PROOF', a[3])
