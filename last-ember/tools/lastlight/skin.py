"""Skins: a sculpt is unwrapped and every texel of its sheet is painted straight from the sculpt (skin.py is to pictures what
sculpt.py is to shapes). A texel knows where it sits on the body and which soft shapes it belongs to; from that come pores, veins,
rot, torn flesh, cloth folds, plaid, rips, rust, cracks, stitches and running blood, each with its own height (for the normals),
colour and shine. All patterns live in the body's own space, so seams between pieces of the sheet do not show.

A tile is (albedo, normal, extra): albedo is stored as a square root like the painted vertices, with the crevice shadow in it; the
normal is in the body's own space (no tangents needed, the bones turn it); extra is shine, glow, and how much of the survivor's or
walker's random cloth tint applies."""
import os
from multiprocessing.pool import ThreadPool
import numpy as np, xatlas
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from sculpt import fbm, noise, rgb, MAT

sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * (t[:, None] if np.ndim(t) == 1 and np.ndim(a) != 1 else t)
ridge = lambda P, f, s, o=3: 1 - np.abs(fbm(P, f, s, o) * 2 - 1)
STYLE = dict(texel=4.0, seed=1, flay=.0, rot=.35, vein=.6, livid=.5, veincol='#3b2436', rotcol='#5b1a14', rawcol='#7d2018', pattern=None, pcol='#2a2a30', tear=.35, grime=.55, rust=.5, hot=0, hotcol='#ff5a1c', hotat=None, ao=1.0, bump=1.0, gain=1.0)

class Cells:
    """scattered points (one per cell of a jittered grid): distance to the nearest and second, and a random number for each"""
    def __init__(s, lo, hi, f, seed):
        r = np.random.RandomState(seed); n = np.maximum(np.ceil((hi - lo) * f).astype(int) + 2, 1); g = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3)
        s.p = (lo + (g - .5 + r.rand(*g.shape)) / f).astype(np.float32); s.r = r.rand(len(g)).astype(np.float32); s.q = r.rand(len(g)).astype(np.float32); s.t = cKDTree(s.p); s.f = f
    def at(s, X):
        d, i = s.t.query(X, 2, workers=2); return (d[:, 0] * s.f).astype(np.float32), (d[:, 1] * s.f).astype(np.float32), s.r[i[:, 0]], s.q[i[:, 0]]

def unwrap(X, F, texel, pad=3):
    a = xatlas.Atlas(); a.add_mesh((X * 1.0).astype(np.float32), F.astype(np.uint32)); c = xatlas.ChartOptions(); c.max_cost = 5.0; c.normal_deviation_weight = 1.2; c.max_iterations = 3
    p = xatlas.PackOptions(); p.texels_per_unit = texel; p.padding = pad; p.bilinear = True; p.bruteForce = len(F) < 3000; p.create_image = False
    a.generate(c, p); vm, idx, uv = a[0]; return vm, idx.astype(np.int32), uv * np.array([a.width, a.height], np.float32), a.width, a.height

def raster(P, N, F, uv, w, h):
    """position, smooth normal and coverage for each texel"""
    pos = np.zeros((h, w, 3), np.float32); nor = np.zeros((h, w, 3), np.float32); cov = np.zeros((h, w), bool); T = uv[F]
    lo = np.maximum(np.floor(T.min(1) - 1).astype(int), 0); hi = np.minimum(np.ceil(T.max(1) + 1).astype(int), [w, h])
    for k, f in enumerate(F):
        a, b, c = T[k]; d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-9: continue
        x, y = np.meshgrid(np.arange(lo[k, 0], hi[k, 0]) + .5, np.arange(lo[k, 1], hi[k, 1]) + .5); u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d; v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d; q = 1 - u - v
        e = 1.0 / max(np.sqrt(abs(d)), 1.0) * .8; m = (u > -e) & (v > -e) & (q > -e); inn = (u >= 0) & (v >= 0) & (q >= 0); yy, xx = (y[m] - .5).astype(int), (x[m] - .5).astype(int); ok = inn[m] | ~cov[yy, xx]; yy, xx = yy[ok], xx[ok]; B = np.stack([u[m][ok], v[m][ok], q[m][ok]], 1)
        pos[yy, xx] = B @ P[f]; nor[yy, xx] = B @ N[f]; cov[yy, xx] = True
    return pos, nor, cov

def paint(s, X, N, samp, lap, vox, cells):
    """X: points on the skin, N: their normals. Returns colour, normal, shine, glow, tint"""
    o = s.style; sd = o['seed'] * 7 + 3; n = len(X); live = s.P; ds = np.stack([(np.abs(p.d(X)) if p.cut else p.d(X)) for p in live], 1); near = ds.min(1, keepdims=True)
    w = np.exp(-np.maximum(ds - near, 0) / .16).astype(np.float32); w /= w.sum(1, keepdims=True); W = lambda f: w[:, [i for i, p in enumerate(live) if f(p)]].sum(1) if any(f(p) for p in live) else np.zeros(n, np.float32)
    M = {k: W(lambda p, k=k: p.mat == k and not p.cut) for k in MAT}; cut = W(lambda p: p.cut); fleshcut = W(lambda p: p.cut and p.mat in ('wet', 'skin'))
    ax = np.array([(lambda d: d / max(np.linalg.norm(d), 1e-6))(p.g[1] - p.g[0]) if p.kind in ('cap', 'cyl') else (0, 0, 1) for p in live], np.float32); ax[ax[:, 2] < 0] *= -1; A = w @ ax; A /= np.maximum(np.linalg.norm(A, axis=1, keepdims=True), 1e-5)
    has = lambda k: M[k].max() > .02; tears = o['tear']; flay = np.array([getattr(p, 'flay', None) if getattr(p, 'flay', None) is not None else o['flay'] for p in live], np.float32); fl = w @ flay
    hotw = w @ np.array([p.hot for p in live], np.float32)
    along = lambda Y, k: Y - A * ((Y * A).sum(1) * (1 - k))[:, None]                             # squeeze the pattern along the limb: threads and fibres run down it
    skin = M['skin'] + .0; rag = M['cloth'] + M['tint']; memo = {}
    def relief(Y, full):
        """height of the surface at Y in body units; with full, also the masks the colours need"""
        h = np.zeros(n, np.float32); k = {}; S = np.zeros(n, np.float32)
        if has('skin'):
            Q = along(Y, .22); wr = ridge(Y - A * ((Y * A).sum(1) * -.8)[:, None], .5, sd + 4, 2); fine = fbm(Y, 1.5, sd + 6, 2); big = fbm(Y, .20, sd + 5, 2)
            vn = np.abs(fbm(Y, .17, sd + 8, 3) - .5); vein = sm(.026, .004, vn) * sm(.42, .56, fbm(Y, .07, sd + 9, 2) + .12 * o['vein']) * o['vein']
            d1, d2, r1, r2 = cells['rot'].at(Y); les = sm(.42, .22, d1 / (.55 + .75 * r2)) * (r1 < o['rot'] * .8); rim = sm(.62, .40, d1 / (.55 + .75 * r2)) * (r1 < o['rot'] * .8) * (1 - les)
            raw = sm(.50, .545, fbm(Y, .105, sd + 12, 4) + (fl - .5) * .46) * (fl > .001); lip = sm(.455, .50, fbm(Y, .105, sd + 12, 4) + (fl - .5) * .46) * (fl > .001) * (1 - raw); fib = ridge(Q, 1.05, sd + 14, 2)
            hs = (.62 * (wr - .6) + .30 * (fine - .5) + .9 * (big - .5) + .5 * vein + .45 * rim - .75 * les) * (1 - raw) + raw * (-1.0 + 1.0 * fib) + lip * .55; h += skin * hs
            if full: k.update(wr=wr, fine=fine, big=big, vein=vein, les=les * (1 - raw), rim=rim * (1 - raw), raw=raw, lip=lip, fib=fib)
        if rag.max() > .02:
            Q = along(Y, .30); fold = ridge(Q + (fbm(Y, .12, sd + 21, 2)[:, None] - .5) * 5, .26, sd + 20, 2); thread = fbm(Y, 1.9, sd + 22, 1); t = fbm(along(Y, .55), .19, sd + 23, 4) + (tears - .5) * .34; hole = sm(.565, .59, t); fray = sm(.53, .565, t) * (1 - hole); hc = 1.7 * (fold - .62) + .18 * (thread - .5) - 1.1 * hole + .35 * fray; h += rag * hc
            if full: k.update(fold=fold, thread=thread, hole=hole, fray=fray)
        if has('metal') or has('paint'):
            m = M['metal'] + M['paint']; dent = fbm(Y, .22, sd + 30, 2); rust = sm(.5, .62, fbm(Y, .16, sd + 31, 4) + (o['rust'] - .5) * .3); pit = fbm(Y, 1.3, sd + 32, 2); scr = sm(.03, .0, np.abs(fbm(along(Y, .12) @ np.array([[.9, .3, .1], [-.3, .9, .2], [0, -.2, 1]], np.float32), 1.1, sd + 33, 2) - .5)); h += m * (.8 * (dent - .5) + rust * (.7 * (pit - .5) + .2) - .22 * scr)
            if full: k.update(rust=rust, pit=pit, scr=scr)
        if has('bone'):
            Q = along(Y, .2); cr = sm(.035, .0, np.abs(fbm(Q, .55, sd + 40, 3) - .5)); b2 = fbm(Y, .7, sd + 41, 2); h += M['bone'] * (-.4 * cr + .4 * (b2 - .5))
            if full: k.update(crack=cr, b2=b2)
        if has('stone'):
            d1, d2, r1, r2 = cells['stone'].at(Y); e = sm(.13, .0, d2 - d1); g = fbm(Y, .55, sd + 45, 4); h += M['stone'] * (1.9 * (g - .5) - 1.5 * e + .8 * (r1 - .5))
            if full: k.update(crev=e, grain=g, slab=r1)
        if has('leather') or has('bark') or has('wood'):
            m = M['leather'] + M['bark'] + M['wood']; d1, d2, _, _ = cells['fine'].at(along(Y, .6)); c = sm(.2, .0, d2 - d1); fo = ridge(along(Y, .3), .4, sd + 50, 2); h += m * (-.35 * c + .7 * (fo - .6))
            if full: k.update(crackle=c, crease=fo)
        w2 = M['wet'] + fleshcut
        if w2.max() > .02:
            Q = along(Y, .3); fib = ridge(Q, .75, sd + 60, 3); d1, d2, r1, _ = cells['fine'].at(Y); clot = sm(.75, .2, d1) * (r1 > .45); vn = sm(.03, .0, np.abs(fbm(Y, .3, sd + 61, 3) - .5)); h += np.minimum(w2, 1) * (.9 * (fib - .6) + .55 * clot + .35 * vn)
            if full: k.update(wfib=fib, clot=clot, wvein=vn)
        for q in s.post:
            if q[0] != 'seam': continue
            _, c, nn, R, wd, gap = q; e = Y - c; t = e @ nn + (fbm(Y, .16, sd + 70, 2) - .5) * 3.0; f = e - t[:, None] * nn; r = np.linalg.norm(f, axis=1); u = np.cross(nn, [.31, .22, .92]); u /= np.linalg.norm(u); v = np.cross(nn, u); th = np.arctan2(f @ v, f @ u) * np.maximum(r, 2) / gap; inside = sm(R, R * .88, np.linalg.norm(e, axis=1)); ph = th - np.floor(th)
            slit = sm(wd, wd * .3, np.abs(t)) * inside; puff = sm(wd * 4.5, wd, np.abs(t)) * inside; st = sm(.17, .09, np.abs(ph - .5)) * sm(wd * 4.2, wd * 3.6, np.abs(t)) * inside; h += .7 * puff - 1.3 * slit * (1 - st) + .8 * st
            if full: S = np.maximum(S, slit * (1 - st)); k['thread2'] = np.maximum(k.get('thread2', 0), st); k['puff'] = np.maximum(k.get('puff', 0), puff * (1 - slit))
        if full: k['slit'] = S; return h, k
        return h
    h, k = relief(X, True); e = .22; G = np.stack([(relief(X + np.eye(3, dtype=np.float32)[i] * e, False) - h) / e for i in range(3)], 1) * o['bump'] * .8; G -= N * (G * N).sum(1)[:, None]; l = np.linalg.norm(G, axis=1, keepdims=True); G *= 1.5 / np.maximum(1.5, l); Nb = N - G; Nb /= np.linalg.norm(Nb, axis=1, keepdims=True)
    # ---- colour
    C = np.zeros((n, 3), np.float32); mo = fbm(X, .16, 2, 4); f2 = fbm(X, .7, 9, 2)
    for i, p in enumerate(live):
        c = p.col[None] * (1 + p.mott * ((mo - .5) * 2.0 + (f2 - .5) * .9))[:, None]
        if p.paint is not None: c = p.paint(X, c, N)
        C += w[:, i:i + 1] * c
    gl = (w @ np.array([p.gloss for p in live])).astype(np.float32); em = (w @ np.array([p.glow for p in live])).astype(np.float32); tint = M['tint'].copy(); full = lambda c: np.broadcast_to(rgb(c), (n, 3))
    if has('skin'):
        L = o['livid']; a = fbm(X, .085, sd + 90, 3); b = fbm(X, .11, sd + 91, 3); c = C.copy(); c = mix(c, c * np.array([.74, .58, .70]), sm(.48, .66, a) * L); c = mix(c, c * np.array([.86, .98, .66]), sm(.5, .68, b) * L); c *= (.72 + .52 * k['wr'] * (.75 + .5 * k['fine']))[:, None]
        c = mix(c, c * rgb(o['veincol']) * 2.4, k['vein'] * .75); c = mix(c, full('#8f7a3e') * (.6 + .6 * k['fine'])[:, None], k['rim'] * .55); c = mix(c, full(o['rotcol']) * (.45 + .9 * k['fine'])[:, None], k['les'] * .9)
        c = mix(c, c * 1.12 + .035, k['lip'] * .8); r = full(o['rawcol']) * (.40 + 1.0 * k['fib'] ** 2)[:, None]; r = mix(r, full('#b98a5c'), sm(.62, .75, fbm(X, .5, sd + 93, 2)) * .5); c = mix(c, r, k['raw'])
        if o['hot']: v = sm(.028, .006, np.abs(fbm(X, .115, sd + 95, 3) - .5)) * sm(.40, .56, fbm(X, .05, sd + 96, 2) + .1 * o['hot']) * hotw * (sm(o['hotat'][2], o['hotat'][1], np.linalg.norm(X - np.array(o['hotat'][0], np.float32), axis=1)) if o['hotat'] else 1); c = mix(c, full(o['hotcol']), v * .9 * skin); em += v * o['hot'] * skin; k['hotv'] = v
        C = mix(C, c, skin); gl = mix(gl, np.clip(gl + .10 * (k['fine'] - .5) + .42 * k['raw'] + .3 * k['les'], 0, .9), skin)
    if rag.max() > .02:
        c = C.copy(); 
        if o['pattern']:
            u = (X * A).sum(1); B = X - A * u[:, None]; v = B[:, 1] + .6 * B[:, 0] * np.sign(B[:, 1] + 1e-3); pc = full(o['pcol']); saw = lambda x, d, f: sm(f, f - .08, np.abs((x / d) % 1 - .5) * 2)
            if o['pattern'] == 'plaid': c = mix(c, pc, saw(u, 3.6, .42) * .62 * M['tint']); c = mix(c, pc, saw(v, 3.6, .42) * .62 * M['tint']); c = mix(c, c * 1.5 + .04, saw(u + 1.8, 3.6, .1) * M['tint'] * .7)
            elif o['pattern'] == 'stripe': c = mix(c, pc, saw(u, 4.4, .5) * .8 * M['tint'])
            elif o['pattern'] == 'pin': c = mix(c, pc, saw(v, 2.0, .24) * .6 * M['tint'])
            elif o['pattern'] == 'camo': g = fbm(X, .19, sd + 97, 2); c = mix(c, pc, sm(.5, .53, g)); c = mix(c, pc * .55, sm(.57, .6, fbm(X, .23, sd + 98, 2)))
        c *= (.50 + .72 * k['fold'] + .22 * (k['thread'] - .5))[:, None]; c = mix(c, c * .5 + rgb('#2b2014') * .5, sm(.42, .66, fbm(X, .13, sd + 99, 4) + (o['grime'] - .5) * .3) * .75); c = mix(c, c * 1.35 + .05, k['fray'] * .7); c = mix(c, full('#2a0d0a') * (.5 + k['thread'])[:, None], k['hole']); C = mix(C, c, rag); tint *= 1 - k['hole']; gl = mix(gl, gl * .8 + .25 * k['hole'], rag)
    if 'rust' in k:
        m = M['metal'] + M['paint']; c = C * (.75 + .5 * k['pit'])[:, None]; c = mix(c, c * 1.7 + .08, k['scr'] * .7); c = mix(c, mix(full('#5a2c14'), full('#8a4a1e'), k['pit']) * .85, k['rust'] * .85); C = mix(C, c, m); gl = mix(gl, gl * (1 - .75 * k['rust']) + .1 * k['scr'], m)
    if 'crack' in k: c = C * (.70 + .55 * k['b2'])[:, None]; c = mix(c, full('#2a160c'), k['crack'] * .75); c = mix(c, c * np.array([.72, .5, .36]), sm(.45, .7, fbm(X, .2, sd + 100, 3)) * .7); C = mix(C, c, M['bone'])
    if 'crev' in k: c = C * (.62 + .72 * k['grain'] + .22 * (k['slab'] - .5))[:, None]; c = mix(c, c * .28, k['crev']); C = mix(C, c, M['stone'])
    if 'crackle' in k: m = M['leather'] + M['bark'] + M['wood']; c = C * (.62 + .62 * k['crease'])[:, None]; c = mix(c, c * .5, k['crackle'] * .8); C = mix(C, c, m)
    if 'wfib' in k: m = np.minimum(M['wet'] + fleshcut, 1); c = C * (.42 + .95 * k['wfib'])[:, None]; c = mix(c, c * 1.5 + rgb('#3a0a08') * .5, k['clot'] * .5); c = mix(c, c * .45, k['wvein'] * .6); C = mix(C, c, m); gl = mix(gl, np.maximum(gl, .72), m)
    # worn edges, dirt in the folds
    cv = np.clip(-samp(lap, X) / vox, -1, 1) * s.edge; keep = 1 - M['glow']; C *= (1 - np.clip(cv, 0, 1) * .5 * keep)[:, None]; C += (np.clip(-cv, 0, 1) * keep)[:, None] * (C * .5 + .02); C *= np.clip(1 + .20 * h * keep, .55, 1.35)[:, None]
    if k['slit'] is not None and 'thread2' in k: C = mix(C, C * np.array([1.12, .72, .68]), k['puff'] * .6); C = mix(C, full('#240605'), k['slit']); C = mix(C, full('#15100d'), k['thread2'] * .92); gl = mix(gl, .7, k['slit']); tint *= 1 - np.clip(k['slit'] + k['thread2'], 0, 1); em *= 1 - np.clip(k['slit'] + k['thread2'], 0, 1)
    for q in s.post:
        if q[0] == 'blood':
            _, c, r, amt, bc, f, z = q; dd = np.linalg.norm(X - c, axis=1); g = np.clip(1.25 - dd / r, 0, 1) * amt; Y = X * np.array([1, 1, .34], np.float32); base = fbm(X, f, z, 3) * .55 + fbm(Y, f * 2.2, z + 5, 3) * .45; m = np.clip((g + base - 1.0) * 6, 0, 1); d1, _, r1, r2 = cells['fine'].at(X); m = np.maximum(m, sm(.34 * r2 + .06, .2 * r2, d1) * (r1 > .62) * sm(1.45, .6, dd / r) * amt); edge = m * (1 - m) * 4; deep = sm(.7, 1, m) * sm(.4, .7, fbm(X, .4, z + 9, 2))
            col = bc * (1.15 - .55 * deep)[:, None]; hold = m * (.93 - .25 * np.minimum(M['glow'] + (em > .3), 1)); C = mix(C, col * (1 - .35 * edge)[:, None], hold); gl = mix(gl, .55 + .35 * deep, m); tint *= 1 - m
        elif q[0] == 'fade': _, z0, z1, amt, fc = q; m = np.clip((X[:, 2] - z0) / (z1 - z0), 0, 1) * amt * np.clip(.2 + 1.5 * fbm(X, .3, 5, 4), 0, 1); C = mix(C, np.broadcast_to(fc * 1.0, (n, 3)) * (.6 + .8 * f2)[:, None], m); gl *= 1 - .6 * m; tint *= 1 - m
    # crevice shadow, near and far
    Z = max(1.0, (s.hi3[2] - s.lo3[2]) / 60); ao = np.ones(n, np.float32)
    for r, a in ((1.0, .26), (2.4, .26), (5 * Z, .24), (10 * Z, .18)): ao -= a * o['ao'] * np.clip((r - samp(s.D, X + N * r)) / r, 0, 1)
    ao = np.clip(ao, .10, 1); C = np.clip(C * o['gain'], 0, 1.0) * np.sqrt(mix(ao, np.ones(n, np.float32), np.clip(M['glow'], 0, 1)))[:, None]
    return C, Nb, np.clip(gl, .02, 1), np.clip(em, 0, 1), np.clip(tint, 0, 1)

def tile(s, X, F, samp, gx, lap, vox):
    s.style = dict(STYLE, **s.style); o = s.style; s.lo3, s.hi3 = X.min(0), X.max(0); grad = lambda P: (lambda g: g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-6))(np.stack([samp(gx[i], P) for i in range(3)], -1))
    vm, F2, uv, w, h = unwrap(X, F, o['texel'] * float(os.environ.get('LL_TEXEL', 1))); P = X[vm]; pos, _, cov = raster(P, grad(P), F2, uv, w, h); Y = pos[cov]
    for _ in range(3): d = samp(s.D, Y); Y = Y - grad(Y) * np.clip(d, -1.2 * vox, 1.2 * vox)[:, None] * .8
    Y = Y.astype(np.float32); N = grad(Y).astype(np.float32); lo, hi = s.lo3 - 6, s.hi3 + 6; cells = dict(rot=Cells(lo, hi, .15, o['seed']), stone=Cells(lo, hi, .085, o['seed'] + 1), fine=Cells(lo, hi, .62, o['seed'] + 2))
    n = 60000
    with ThreadPool(int(os.environ.get('T', 4))) as p: out = p.map(lambda i: paint(s, Y[i:i + n], N[i:i + n], samp, lap, vox, cells), range(0, len(Y), n), 1)
    C, Nb, gl, em, ti = (np.concatenate([q[i] for q in out]) for i in range(5)); al = np.zeros((h, w, 3), np.uint8); no = np.zeros((h, w, 3), np.uint8); ex = np.zeros((h, w, 3), np.uint8)
    al[cov] = np.round(C * 255); no[cov] = np.round((Nb * .5 + .5) * 255); ex[cov] = np.round(np.stack([gl, em, ti], 1) * 255); ii = ndi.distance_transform_edt(~cov, return_distances=False, return_indices=True); al, no, ex = (t[ii[0], ii[1]] for t in (al, no, ex))      # bleed outwards so shrinking the sheet never pulls in the gaps
    return vm, F2, uv, (al, no, ex)

def sheet(tiles, width):
    """tiles: list of (h, w). Shelf packing by height; returns positions and the height used"""
    order = sorted(range(len(tiles)), key=lambda i: -tiles[i][0]); pos = [None] * len(tiles); sky = [(0, 0, width)]                                         # skyline: x, y, width
    for i in order:
        h, w = tiles[i]; best = None
        for a in range(len(sky)):
            x = sky[a][0]
            if x + w > width: break
            y, b, left = 0, a, w
            while left > 0: y = max(y, sky[b][1]); left -= sky[b][2]; b += 1
            if best is None or y + h < best[0]: best = (y + h, x, y)
        top, x, y = best; pos[i] = (x, y); new = []
        for (a, b, c) in sky:
            if a + c <= x or a >= x + w: new.append((a, b, c)); continue
            if a < x: new.append((a, b, x - a))
            if a + c > x + w: new.append((x + w, b, a + c - x - w))
        new.append((x, top, w)); new.sort(); sky = new
    return pos, max(t for _, t, _ in sky)
