"""Performs the lines. Every line has a note from the director; the model acts it several times and the best take that still
sounds like the same person is kept. Qwen3-TTS (Apache 2.0), runs on this machine.   python act.py takes [ids]"""
import json, sys, time
from pathlib import Path
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
HERE = Path(__file__).resolve().parent.parent; OUT = HERE / 'audio' / 'takes'; OUT.mkdir(parents=True, exist_ok=True)
S = json.loads((HERE / 'audio' / __import__('os').environ.get('SCRIPT', 'script.json')).read_text()); n = int(sys.argv[1]); ids = sys.argv[2:]
torch.set_num_threads(int(__import__("os").environ.get("THREADS", 12))); m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.float32)
for L in S['lines']:
    if ids and L['id'] not in ids: continue
    for k in range(n):
        f = OUT / f"{L['id']}_{k}.wav"
        if f.exists(): continue
        t = time.time(); torch.manual_seed(k * 101 + sum(map(ord, L['id']))); w, sr = m.generate_voice_design(text=L['text'], language='English', instruct=S['voices'][L['who']] + ' ' + L['note'], max_new_tokens=220); sf.write(f, w[0], sr); print(f.name, round(len(w[0]) / sr, 1), 's in', round(time.time() - t), flush=True)
