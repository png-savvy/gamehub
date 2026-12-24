"""Listens back to the takes of the full script and keeps the best. Remembers what it has heard in audio/heard.json, so it can be run again
after more takes. Writes audio/lines/<id>.wav, audio/cut_full.json (mouth shapes, loudness, length) and prints the lines that need another go.
   python listen.py [id=take ...] to overrule the choice"""
import json, re, sys, difflib; from pathlib import Path
import numpy as np, soundfile as sf, torch, librosa
sys.path.insert(0, str(Path(__file__).parent)); A = Path(__file__).resolve().parent.parent / 'audio'; S = json.loads((A / 'script_full.json').read_text()); force = dict(a.split('=') for a in sys.argv[1:] if '=' in a); hf = A / 'heard.json'; H = json.loads(hf.read_text()) if hf.exists() else {}
norm = lambda t: re.sub(r'[^a-z ]', '', re.sub(r"[-.]", ' ', t.lower()).replace('mr', 'mister')).split(); todo = [] if '--fast' in sys.argv else [(L, f) for L in S['lines'] for f in sorted((A / 'takes').glob(L['id'] + '_?.wav')) if f.stem not in H]
if todo:
    src = (Path(__file__).parent / 'pick.py').read_text(); pre = src[src.index('class Head'):src.index('T = {}')]; from transformers import pipeline, Wav2Vec2Model, Wav2Vec2PreTrainedModel; from qwen_tts import Qwen3TTSModel; exec(pre); torch.set_num_threads(12); norm = lambda t: re.sub(r'[^a-z ]', '', re.sub(r"[-.]", ' ', t.lower()).replace('mr', 'mister')).split()
    for L, f in todo:
        w, sr = sf.read(f, dtype='float32'); w, _ = librosa.effects.trim(w, top_db=38); y = librosa.resample(w, orig_sr=sr, target_sr=16000); r = hear({'raw': y, 'sampling_rate': 16000}, generate_kwargs={'language': 'en'}); f0 = librosa.yin(y, fmin=60, fmax=500, sr=16000); rms = librosa.feature.rms(y=y)[0]; v = f0[:len(rms)][rms[:len(f0)] > rms.max() * .15]
        H[f.stem] = dict(id=L['id'], who=L['who'], words=[(c['text'].strip(), *c['timestamp']) for c in r['chunks']], heard=r['text'].strip(), spk=[round(float(q), 4) for q in who(w, sr)], mood=[round(float(q), 3) for q in mood(y)], pitch=float(np.median(v)), swing=float(12 * np.std(np.log2(v / np.median(v)))), len=len(w) / sr); print('heard', f.stem, H[f.stem]['heard'], flush=True)
        hf.write_text(json.dumps(H))
# how much energy the direction asks for, and (where it matters) how pleasant it should sound, both 0 to 1
WANT = dict(tired=(.32,), upset=(.85, .3), smug=(.42, .55), worried=(.62, .25), uneasy=(.45,), terror=(.95, .2), scared=(.72, .2), sad=(.42, .2), firm=(.62,), relief=(.6,), haunted=(.36,), shock=(.62, .25), hope=(.8,), guilt=(.42, .25), polite=(.5, .6), hungry=(.4,), gentle=(.36, .55), touched=(.5, .65), baffled=(.6,), panic=(.92, .2), eager=(.85,), deadpan=(.36,), proud=(.62, .65), eerie=(.35,), eerie2=(.3,), grand=(.55,), offended=(.5, .25), queasy=(.5,), sly=(.45, .55), delighted=(.72, .7), joy=(.9, .7), focused=(.5,), realise=(.55,), dry=(.42,), hopeful=(.65, .55), thinking=(.42,), grim=(.36, .25), bridal=(.5, .6), showman=(.88, .65), fury=(.62, .15), menace=(.5, .15), bliss=(.55, .75), tender=(.35, .6), bored=(.32,), angry=(.68, .2))
MOOD = {b['say']: b['mood'] for n in json.loads((A.parent / 'story' / 'story.json').read_text())['nodes'].values() for b in n['beats'] if 'say' in b}
def miss(h): w = WANT.get(MOOD.get(h['id']), (.5,)); return abs(h['mood'][0] - w[0]) + (.35 * abs(h['mood'][2] - w[1]) if len(w) > 1 else 0)
import cut as _c # the mouth rules
SAY = (('$40,000', 'forty thousand'), ('1974', 'nineteen seventy four'), ('19', 'nineteen'), ('30', 'thirty'), ('408', 'four oh eight'), ('22', 'twenty two'), ('11', 'eleven'), ('412', 'four twelve'), ('200', 'two hundred'), ('71', 'seventy one'), ('6', 'six')); spell = lambda t: __import__('functools').reduce(lambda x, q: x.replace(*q), SAY, t)
OLD = {i for i in ('h1', 'h2', 'm1', 'm2', 'm3', 'd1', 'd2', 'n1', 'n2', 'n3', 's1', 's2', 'r1', 'r2', 'j1', 'j2')}; P = {**json.loads((A / 'picked.json').read_text()), **json.loads((A / 'picked_demo.json').read_text())}
M = {}
for k, h in H.items():
    if h['id'] not in OLD or P.get(h['id'], {}).get('take') == k: M.setdefault(h['who'], []).append(np.array(h['spk']) * (3 if h['id'] in OLD else 1))
mean = {c: (lambda m: m / np.linalg.norm(m))(np.mean(v, 0)) for c, v in M.items()}; mp = {c: float(np.median([h['pitch'] for h in H.values() if h['who'] == c])) for c in mean}; cf = A / 'cut_full.json'; C = json.loads(cf.read_text()) if cf.exists() else {}; weak = []
for L in S['lines']:
    i = L['id']; ks = [k for k, h in H.items() if h['id'] == i]
    if not ks: continue
    for k in ks: h = H[k]; h['ok'] = difflib.SequenceMatcher(None, norm(L['text']), norm(spell(h['heard']))).ratio(); h['same'] = float(np.array(h['spk']) @ mean[h['who']]); h['off'] = abs(12 * np.log2(h['pitch'] / mp[h['who']])); n = len(norm(L['text'])); h['slow'] = max(0, h['len'] / n - .95) + max(0, .17 - h['len'] / n) * 6; h['score'] = 2.2 * h['ok'] + 2.0 * h['same'] + .02 * min(h['swing'], 6) - .04 * max(0, h['off'] - 3) - .6 * h['slow'] - 1.3 * miss(h)
    b = f"{i}_{force[i]}" if i in force else P[i]['take'] if i in OLD and i in P else C[i]['take'] if i in C and C[i].get('forced') else max(ks, key=lambda k: H[k]['score']); h = H[b]
    w, sr = sf.read(A / 'takes' / f'{b}.wav', dtype='float32'); w, _ = librosa.effects.trim(w, top_db=38); n = int(.012 * sr); w[:n] *= np.linspace(0, 1, n); w[-n:] *= np.linspace(1, 0, n); sf.write(A / 'lines' / f'{i}.wav', w, sr); _c.P[i] = dict(len=len(w) / sr, words=h['words']); e = np.abs(librosa.util.frame(np.pad(w, (0, sr)), frame_length=sr // 24, hop_length=sr // 24)).mean(0); e = e / (np.percentile(e[e > e.max() * .05], 90) + 1e-6)
    C[i] = dict(take=b, len=len(w) / sr, mouths=_c.mouth(i), env=[round(float(min(1, q)), 2) for q in e[:int(len(w) / sr * 24) + 1]], **({'forced': 1} if i in force or C.get(i, {}).get('forced') else {}))
    if i not in OLD and (h['ok'] < .84 or h['same'] < .80 or h['off'] > 6 or h['slow'] > .25): weak.append(i); print(f"WEAK {i} {h['who']} words {h['ok']:.2f} same {h['same']:.2f} pitch off {h['off']:.1f} slow {h['slow']:.2f} | {L['text']} || {h['heard']}")
cf.write_text(json.dumps(C)); (A / 'weak.txt').write_text(' '.join(weak)); print(len(C), 'lines cut,', len(weak), 'weak, total', round(sum(c['len'] for c in C.values()) / 60, 1), 'min')
