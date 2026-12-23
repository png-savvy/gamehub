"""Everything the moving demo needs to know about time: writes demo/story.json from audio/cut.json and the lines for the three answers."""
import json, sys; from pathlib import Path
import numpy as np, soundfile as sf
sys.path.insert(0, str(Path(__file__).parent)); H = Path(__file__).resolve().parent.parent; A = H / 'audio'; C = json.loads((A / 'cut.json').read_text()); S = {l['id']: l for f in ('script.json', 'script_demo.json') for l in json.loads((A / f).read_text())['lines']}
P = json.loads((A / 'picked.json').read_text()); f = A / 'picked_demo.json'; P2 = json.loads(f.read_text()) if f.exists() else {}
import re; src = (Path(__file__).parent / 'cut.py').read_text().split("L = lambda i")[0].replace("Path(__file__).resolve().parent.parent", "H").replace("(A / 'picked.json').read_text()", "json.dumps({**P0, **P2})"); P0 = P; exec(src)
allp = {**P0, **P2}
def env(i):
    w, sr = sf.read(A / 'lines' / f'{i}.wav'); n = sr // 24; r = np.array([np.sqrt((w[k:k + n] ** 2).mean()) for k in range(0, len(w), n)]); return [round(float(x), 2) for x in np.clip(r / np.percentile(r, 92), 0, 1)]
LEN = lambda i, d: P2[i]['len'] if i in P2 else d; q = lambda t: round(round(t * 12) / 12, 4)
out = dict(at=C['at'], mouths={i: mouth(i) for i in allp}, env={i: env(i) for i in allp}, len={i: allp[i]['len'] for i in allp}, text={i: S[i]['text'].replace('Mister', 'Mr.') for i in allp}, a=[dict(t=1.0, len=q(LEN('s1', 4) + 1.7)), dict(t=.7, len=q(LEN('s2', 2) + 2.0))], b=[dict(t=.25, len=q(max(3.4, LEN('r1', 2.6) + .9))), dict(t=.3, len=q(LEN('r2', 3) + 1.1))], c=[dict(t=.9, len=q(LEN('j1', 3) + 1.6)), dict(t=.7, len=q(LEN('j2', 4) + 1.9))])
at0 = {l[0]: l[1] for d in C['at'].values() for l in d['lines']}; [at0.update({i: out[k][n]['t']}) for i, k, n in (('s1', 'a', 0), ('s2', 'a', 1), ('r1', 'b', 0), ('r2', 'b', 1), ('j1', 'c', 0), ('j2', 'c', 1))]; out['at0'] = at0
(H / 'demo' / 'story.json').write_text(json.dumps(out)); print('timed', {k: out[k] for k in 'abc'})
