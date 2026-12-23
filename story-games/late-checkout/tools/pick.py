"""Listens back to every take: are the words right, is it the same person, and how much feeling is in it? Keeps the best and
times the mouth shapes to it. Writes audio/lines/<id>.wav and audio/picked.json.   python pick.py [id=take ...] to overrule."""
import json, re, sys, difflib
from pathlib import Path
import numpy as np, soundfile as sf, torch, librosa
from transformers import pipeline, Wav2Vec2Processor, Wav2Vec2Model, Wav2Vec2PreTrainedModel
from qwen_tts import Qwen3TTSModel
HERE = Path(__file__).resolve().parent.parent / 'audio'; S = json.loads((HERE / (__import__('os').environ.get('SCRIPT') or 'script.json')).read_text()); force = dict(a.split('=') for a in sys.argv[1:])
class Head(torch.nn.Module):
    def __init__(s, c): super().__init__(); s.dense = torch.nn.Linear(c.hidden_size, c.hidden_size); s.dropout = torch.nn.Dropout(0); s.out_proj = torch.nn.Linear(c.hidden_size, c.num_labels)
    def forward(s, x): return s.out_proj(torch.tanh(s.dense(x)))
class Feel(Wav2Vec2PreTrainedModel):
    all_tied_weights_keys = {}
    def __init__(s, c): super().__init__(c); s.wav2vec2 = Wav2Vec2Model(c); s.classifier = Head(c); s.post_init()
    def forward(s, x): return s.classifier(s.wav2vec2(x)[0].mean(1))
E = 'audeering/wav2vec2-large-robust-12-ft-emotion-msp-dim'; feel = Feel.from_pretrained(E).eval()
def mood(y): # (energy, control, pleasantness), 0 to 1
    y = (y - y.mean()) / (y.std() + 1e-7)
    with torch.no_grad(): return feel(torch.tensor(y[None], dtype=torch.float32))[0].numpy()
hear = pipeline('automatic-speech-recognition', 'openai/whisper-small', return_timestamps='word'); base = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu', dtype=torch.float32); norm = lambda t: re.sub(r'[^a-z ]', '', t.lower().replace('mr.', 'mister').replace('6', 'six')).split()
def who(w, sr): p = base.create_voice_clone_prompt(ref_audio=(w, sr), x_vector_only_mode=True)[0]; e = p.ref_spk_embedding.float().flatten().numpy(); return e / np.linalg.norm(e)
T = {}
for L in S['lines']:
    for f in sorted((HERE / 'takes').glob(L['id'] + '_*.wav')):
        if L['id'] in force and f.stem != L['id'] + '_' + force[L['id']]: continue
        w, sr = sf.read(f, dtype='float32'); w, _ = librosa.effects.trim(w, top_db=38); y = librosa.resample(w, orig_sr=sr, target_sr=16000); r = hear({'raw': y, 'sampling_rate': 16000}, generate_kwargs={'language': 'en'}); f0 = librosa.yin(y, fmin=60, fmax=500, sr=16000); rms = librosa.feature.rms(y=y)[0]; v = f0[:len(rms)][rms[:len(f0)] > rms.max() * .15]
        T[f.stem] = dict(id=L['id'], who=L['who'], w=w, sr=sr, words=r['chunks'], heard=r['text'].strip(), ok=difflib.SequenceMatcher(None, norm(L['text']), norm(r['text'])).ratio(), spk=who(w, sr), mood=mood(y), pitch=float(np.median(v)), swing=float(12 * np.std(np.log2(v / np.median(v)))), len=len(w) / sr)
M = {c: [t['spk'] for t in T.values() if t['who'] == c] for c in S['voices']}
if 'demo' in (__import__('os').environ.get('SCRIPT') or ''): # new lines have to sound like the people already cast
    for L in json.loads((HERE / 'script.json').read_text())['lines']: w, sr = sf.read(HERE / 'lines' / f"{L['id']}.wav", dtype='float32'); M[L['who']] = M[L['who']] + [who(w, sr)] * 3
mean = {c: (lambda m: m / np.linalg.norm(m))(np.mean(v, 0)) for c, v in M.items() if v}
out = {}; (HERE / 'lines').mkdir(exist_ok=True)
for L in S['lines']:
    c = [k for k in T if T[k]['id'] == L['id']]
    for k in c: t = T[k]; t['same'] = float(t['spk'] @ mean[t['who']]); want = L.get('want', [.5, .5, .5]); t['fit'] = 1 - float(np.abs(t['mood'] - want).mean()); t['score'] = 2.0 * t['ok'] + 1.6 * t['same'] + 1.2 * t['fit'] + .02 * min(t['swing'], 6); print(f"{k:6} score {t['score']:.2f} words {t['ok']:.2f} same {t['same']:.2f} energy/control/joy {np.round(t['mood'], 2)} pitch {t['pitch']:.0f} swing {t['swing']:.1f} {t['len']:.1f}s | {t['heard']}")
    b = L['id'] + '_' + force[L['id']] if L['id'] in force else max(c, key=lambda k: T[k]['score']); t = T[b]; sf.write(HERE / 'lines' / f"{L['id']}.wav", t['w'], t['sr']); out[L['id']] = dict(take=b, len=t['len'], words=[(c['text'].strip(), *c['timestamp']) for c in t['words']])
(HERE / ('picked_demo.json' if 'demo' in (__import__('os').environ.get('SCRIPT') or '') else 'picked.json')).write_text(json.dumps(out, indent=1)); print({k: v['take'] for k, v in out.items()})
