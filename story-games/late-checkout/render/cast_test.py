"""blender -b --factory-startup -P cast_test.py -- who,who out.png : the puppets in a row, posed by the rig."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent))
import puppets as U, troupe as R, perform as P, stage as G, craft as K, sets as Z, bpy, time
a = sys.argv[sys.argv.index('--') + 1:]; who = a[0].split(','); G.reset((.03, .035, .045)); G.box((0, 1.2, -.05), (9, 7, .1), Z.checker(), bevel=0); Z.wall((-4, 1.6), (4, 1.6), 3, Z.damask(), facing=-1); n = len(who); POSES = [dict(aL=(.13, -.27, .95), pL=(0, -.2, 1), hL='open', aR=(-.13, -.22, .8), pR=(0, 1, 0)), dict(aL=(.08, -.32, .95), aR=(-.08, -.32, .92), pL=(0, 1, 0), pR=(0, 1, 0)), dict(aR=(-.27, -.35, 1.15), pR=(0, -1, 0), hR='open'), {}]
for i, w in enumerate(who):
    t = time.time(); p = R.Actor(w); pf = P.Perf(p, [(0, dict(at=((i - (n - 1) / 2) * .72, 0, 0), turn=-8 * (i - (n - 1) / 2), **POSES[i % 4]))], quiet=('rest', 'smile', 'sad', 'grin')[i % 4], blinks=(9,)); P.put(p, pf.state(2)); print('LOADED', w, round(time.time() - t, 1), len(bpy.data.objects))
G.light('AREA', (-2.2, -3.2, 2.8), (0, 0, 1), 190, (1, .76, .5), .6); G.light('AREA', (2.6, -2, 1.6), (0, 0, 1), 60, (.35, .7, 1), .8); G.light('AREA', (0, 1.3, 2.9), (0, 0, 1.2), 70, (.4, .8, .7), 1.2)
G.camera((0, -1.35 - n * .82, 1.35), (0, 0, .92), 38, 5); G.develop(.25); t = time.time(); G.shoot(a[1], 1500, 760, 40); print('TIME', time.time() - t)
