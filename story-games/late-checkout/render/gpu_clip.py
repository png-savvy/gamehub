"""The seven shots the story opens with (and meets Dennis in) are older than direct.py and are played by clip.py. This films them on the Radeon in the same
light, air and size as all the others. blender -b --factory-startup -P gpu_clip.py -- [shot ...]"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, 'gpu_film.py'), encoding='utf-8').read().split("src = _o(")[0]; exec(compile(src, __file__, 'exec'))
import finish as F
a = sys.argv[sys.argv.index('--') + 1:]; names = a or ['wide', 'door', 'marcus1', 'dee1', 'dennis1', 'dennis2', 'dennis3']; SPP = int(os.environ.get('SPP', 40))
f = os.path.join(R, 'clip.py'); src = _o(f, encoding='utf-8').read().split("if __name__ == '__main__':")[0]; __file__ = f; exec(compile(src, f, 'exec'))
for name in names:
    d = OUT / name; d.mkdir(parents=True, exist_ok=True)
    if (d / 'order.json').exists(): continue
    T, st, po = globals()[name](); sc = bpy.context.scene; c = sc.cycles; c.use_adaptive_sampling = False; c.diffuse_bounces, c.glossy_bounces, c.max_bounces = 2, 3, 5; F.finish('corridor' if 'dennis' in name else 'lobby'); order = []
    for i in range(round(T * FPS)):
        s = st(i / FPS + .001); k = hashlib.md5((name + json.dumps(s)).encode()).hexdigest()[:10]; order.append(k); g = d / f'{k}.png'
        if g.exists() or (os.environ.get('PROBE') and i != round(T * FPS * float(os.environ['PROBE']))): continue
        po(s); G.shoot(g, 1920, 1080, SPP, sc.view_settings.exposure)
    if not os.environ.get('PROBE'): (d / 'order.json').write_text(json.dumps(order))
    print('FILMED clip', name, len(order), len(set(order)), flush=True)
