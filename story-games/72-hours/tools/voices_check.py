#!/usr/bin/env python3
"""Does every clip say its line? Transcribes them all and prints the ones that differ (needs: pip install faster-whisper)."""
import json, re, subprocess, sys
from pathlib import Path
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
lines = json.loads(subprocess.run(['python3', '-c', 'import sys,json;sys.path.insert(0,"tools");import voices;print(json.dumps(voices.script()))'], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
model = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=8)
words = lambda s: re.sub(r"[^a-z0-9 ]", '', s.lower().replace('-', ' ').replace("'", '')).split()
def off(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p = d[:]; d[0] = i
        for j, y in enumerate(b, 1): d[j] = min(p[j] + 1, d[j - 1] + 1, p[j - 1] + (x != y))
    return d[-1]
bad = 0
for k, l in lines.items():
    heard = ' '.join(s.text.strip() for s in model.transcribe(str(ROOT / 'public/voice' / f'{k}.mp3'), beam_size=1, condition_on_previous_text=False)[0])
    n = off(words(l['text']), words(heard))
    if n: bad += 1; print(f"{l['who']:6s}{n:2d}  {l['text']}\n          {heard}")
print(bad, 'of', len(lines), 'differ')
