"""Test pictures. blender -b --factory-startup -P proof.py -- out_folder width spp fraction[,fraction] beat [beat ...]"""
import sys, time, traceback; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent))
import direct as X, bpy, stage as G, perform as P
a = sys.argv[sys.argv.index('--') + 1:]; out = Path(a[0]); out.mkdir(exist_ok=True, parents=True); w, spp, fr = int(a[1]), int(a[2]), [float(x) for x in a[3].split(',')]
for i in a[4:]:
    try:
        t = time.time(); sh = X.stage(i); t1 = time.time()
        for p, pf in sh.still: P.put(p, pf.state(0))
        G.develop(.25); sc = bpy.context.scene; c = sc.cycles; c.adaptive_threshold = .1; c.adaptive_min_samples = 4; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.max_bounces = 5; n = int(sh.T * 12); k = 0
        for q in fr:
            f = out / f'{i}@{q}.png'
            while k <= int(n * q): s = sh.frame(k); k += 1
            sh.put(s); G.shoot(f, w, round(w * 9 / 16), spp)
        print('PROOF', i, round(t1 - t, 1), round(time.time() - t1, 1), flush=True)
    except Exception as e: print('FAILED', i, repr(e)); traceback.print_exc()
