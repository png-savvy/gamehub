"""Cuts four beats out of a real heart and writes them into heart.js. Needs ffmpeg and numpy.
The recording (see README.md) is read from ../72-hours/tools/audio/sources/, or from SOUND_SOURCES."""
import base64, os, pathlib, re, subprocess, tempfile, wave
import numpy as np
here = pathlib.Path(__file__).parent
src = pathlib.Path(os.environ.get('SOUND_SOURCES') or here / '../72-hours/tools/audio/sources') / 'com/Athletic_bradycardia_wav.wav'
SR, SLOT, HEAD = 24000, .75, .06  # each beat gets SLOT seconds, and its first knock comes HEAD seconds in
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-af', 'highpass=f=30,lowpass=f=900', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).astype(float)
env = np.sqrt(np.convolve(x * x, np.ones(480) / 480, 'same'))
knocks, i = [], 0
while i < len(x) - SR:  # the first knock of every beat: loud, and well after the one before
    if env[i] > env.max() * .3: knocks.append(i); i += int(.8 * SR)
    else: i += 1
print(len(knocks), 'beats, apart by', np.round(np.diff(knocks) / SR, 2))
out = []
for k in knocks[2:6]:
    b = x[k - int(HEAD * SR):][:int(SLOT * SR)].copy()
    b[int((HEAD + .2) * SR):] *= 2.2                     # the second knock is faint at the chest
    b = np.tanh(b / np.abs(b).max() * 3.2)               # overtones, so small speakers can carry it
    n = int(.03 * SR); b[:n] *= np.linspace(0, 1, n); m = int(.2 * SR); b[-m:] *= np.linspace(1, 0, m) ** 2
    out.append(b / np.abs(b).max() * .8)
pcm = (np.concatenate(out) * 32767).astype('<i2')
with tempfile.TemporaryDirectory() as d:
    with wave.open(f'{d}/h.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{d}/h.wav', '-b:a', '40k', '-map_metadata', '-1', f'{d}/h.mp3'], check=True)
    data = base64.b64encode(open(f'{d}/h.mp3', 'rb').read()).decode()
js = here / 'heart.js'
js.write_text(re.sub(r"const BEATS = '[^']*'", lambda _: f"const BEATS = '{data}'", js.read_text()))
print(len(data), 'characters')
