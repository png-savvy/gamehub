import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent))
import puppets as U, stage as G, craft as K, bpy
a = sys.argv[sys.argv.index('--') + 1:]; who = a[0]; G.reset((.02, .022, .03)); p = U.Puppet(who, mouths=(a[1] if len(a) > 1 else 'rest',), turn=0)
z = p.sz + .2; G.light('AREA', (-1.2, -1.6, z + .7), (0, 0, z), 45, (1, .82, .62), .5); G.light('AREA', (1.4, -.6, z + .1), (0, 0, z), 14, (.35, .6, 1), .8); G.light('AREA', (.5, 1.4, z + .7), (0, 0, z), 40, (.6, .8, 1), .4)
if len(a) > 2: G.camera((.9, -4.2, 1.2), (0, 0, .82), 60, 5.6); w, h = 700, 1000
else: G.camera((.42, -1.75, z + .02), (0, 0, z - .06), 70, 4, (0, -.12, z)); w, h = 800, 900
G.shoot(G.OUT / f'cast_{who}{"_full" if len(a) > 2 else ""}.png', w, h, 40)
