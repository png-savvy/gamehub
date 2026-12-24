"""Performs the lines. Every line has a note from the director; the model acts it several times and tools/listen.py keeps the take that says
the words, sounds like the same person and carries the feeling the direction asks for. Qwen3-TTS (Apache 2.0), runs on this machine.
   python act.py takes [ids]      SCRIPT=script_full.json  FROM=1 (skip take 0)  BATCH=8: lines of a length are acted side by side, three times faster"""
import json, os, sys, time
from pathlib import Path
import soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
HERE = Path(__file__).resolve().parent.parent; OUT = HERE / 'audio' / 'takes'; OUT.mkdir(parents=True, exist_ok=True); E = os.environ.get
S = json.loads((HERE / 'audio' / E('SCRIPT', 'script.json')).read_text()); n = int(sys.argv[1]); ids = sys.argv[2:]; B = int(E('BATCH', 8))
torch.set_num_threads(int(E('THREADS', 12))); m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.float32)
for k in range(int(E('FROM', 0)), n):
    todo = sorted((L for L in S['lines'] if (not ids or L['id'] in ids) and not (OUT / f"{L['id']}_{k}.wav").exists()), key=lambda L: len(L['text']))
    for q in range(0, len(todo), B):
        Ls = todo[q:q + B]; t = time.time(); torch.manual_seed(k * 101 + sum(map(ord, Ls[0]['id']))); w, sr = m.generate_voice_design(text=[L['text'] for L in Ls], language=['English'] * len(Ls), instruct=[S['voices'][L['who']] + ' ' + L['note'] for L in Ls], max_new_tokens=min(220, 60 + 2 * max(len(L['text']) for L in Ls)))
        for L, x in zip(Ls, w): sf.write(OUT / f"{L['id']}_{k}.wav", x, sr)
        print(f'take {k}', q + len(Ls), 'of', len(todo), [L['id'] for L in Ls], round((time.time() - t) / len(Ls)), 's each', flush=True)
