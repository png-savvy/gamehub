"""Small audio workbench: load recordings, place them in time, filter, add rooms, measure loudness, write MP3."""
import json, os, re, subprocess
import numpy as np
from scipy import signal

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
OWN = os.path.join(HERE, 'sources')
SRC = os.environ.get('SOUND_SOURCES') or os.path.join(HERE, '..', '..', '..', '72-hours', 'tools', 'audio', 'sources')  # most of it is shared with 72 Hours
where = lambda path: next((p for p in (os.path.join(OWN, path), os.path.join(SRC, path)) if os.path.exists(p)), path)
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'audio')
rng = np.random.default_rng(24)
used, _cache = set(), {}
db = lambda d: 10 ** (d / 20)


def load(path, a=0, b=None):
    """A recording as a (n, 2) array, cut to seconds a..b."""
    if path not in _cache:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', where(path), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        _cache[path] = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
        assert len(_cache[path]), path
        used.add(path)
    x = _cache[path]
    return x[int(a * SR):None if b is None else int(b * SR)].copy()


def filt(x, lo=None, hi=None, order=2):
    """Keep what lies above lo and below hi."""
    if lo: x = signal.sosfilt(signal.butter(order, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = signal.sosfilt(signal.butter(order, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x


def bell(x, f, gain, q=1.0):
    A, w = 10 ** (gain / 40), 2 * np.pi * f / SR
    al = np.sin(w) / (2 * q)
    b, a = np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]), np.array([1 + al / A, -2 * np.cos(w), 1 - al / A])
    return signal.lfilter(b / a[0], a / a[0], x, axis=0)


def speed(x, r):
    """Tape speed: r > 1 is faster and higher."""
    n = int(len(x) / r)
    if n < 2: return x
    if r > 1: x = signal.sosfiltfilt(signal.butter(6, min(0.98, 0.95 / r), output='sos'), x, axis=0)
    t = np.linspace(0, len(x) - 1.001, n)
    i = t.astype(int); f = (t - i)[:, None]
    return x[i] * (1 - f) + x[i + 1] * f


def fade(x, a=0.005, b=0.02):
    x = x.copy(); na, nb = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    if na: x[:na] *= np.sin(np.linspace(0, np.pi / 2, na))[:, None] ** 2
    if nb: x[-nb:] *= np.cos(np.linspace(0, np.pi / 2, nb))[:, None] ** 2
    return x


def trim(x, floor=-38):
    """Drop dead air before the first sound, so a hit lands exactly where it is placed."""
    e = np.abs(x).max(1); k = np.argmax(e > e.max() * db(floor))
    return x[max(0, k - 60):]


def peak(x, d=0): return x * db(d) / (np.abs(x).max() + 1e-12)


def pan(x, p):
    """-1 left .. 1 right, equal power."""
    m = x.mean(1); a = (p + 1) * np.pi / 4
    return np.stack([m * np.cos(a), m * np.sin(a)], 1) * 1.414


def curve(points, n):
    t, v = zip(*points)
    return np.interp(np.arange(n) / SR, t, v)[:, None]


class Track:
    def __init__(self, secs): self.x = np.zeros((int(secs * SR), 2))
    def put(self, x, at=0, gain=0, p=None):
        if p is not None: x = pan(x, p)
        i = int(at * SR); n = min(len(x), len(self.x) - i)
        if i >= 0 and n > 0: self.x[i:i + n] += x[:n] * db(gain)
        return self


def room(secs, dark=4000, pre=0.012, seed=1, grain=1.0, bright_dies=2.6):
    """A room's echo. Highs die sooner than lows; grain < 1 leaves separate reflections (trees, sheds)."""
    r = np.random.default_rng(seed); n = int(secs * 1.3 * SR); t = np.arange(n) / SR
    out = np.zeros((n + int(pre * SR), 2))
    for lo, hi, k in ((60, 400, 1.15), (400, 1600, 1.0), (1600, dark, 1 / 1.4), (dark, 14000, 1 / bright_dies)):
        x = r.standard_normal((n, 2))
        if grain < 1: x *= r.random((n, 1)) < grain
        x = filt(x, lo, hi) * np.exp(-6.9 * t / (secs * k))[:, None]
        out[int(pre * SR):] += x * (0.5 if lo >= dark else 1)
    return out / np.sqrt((out ** 2).sum() / 2)


def wet(x, ir, amount, tail=True):
    y = np.stack([signal.fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1)
    z = np.zeros_like(y); z[:len(x)] = x
    z += y * amount
    return z if tail else z[:len(x)]


def lufs(x, momentary=False):
    """Loudness (BS.1770). momentary: the loudest 400 ms instead of the whole."""
    y = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0)
    y = signal.lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], y, axis=0)
    w, h = int(0.4 * SR), int(0.1 * SR)
    if len(y) < w: y = np.vstack([y, np.zeros((w - len(y), 2))])
    c = np.vstack([np.zeros(2), np.cumsum(y ** 2, 0)])
    i = np.arange(0, len(y) - w + 1, h); p = ((c[i + w] - c[i]) / w).sum(1) + 1e-12
    L = -0.691 + 10 * np.log10(p)
    if momentary: return L.max()
    p = p[L > -70]
    if not len(p): return -70
    L = -0.691 + 10 * np.log10(p); p = p[L > -0.691 + 10 * np.log10(p.mean()) - 10]
    return -0.691 + 10 * np.log10(p.mean())


def limit(x, ceil=-1.5):
    """Look-ahead limiter."""
    c, w = db(ceil), int(0.004 * SR)
    g = np.minimum(1, c / (np.abs(x).max(1) + 1e-12))
    if g.min() >= 1: return x
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = uniform_filter1d(minimum_filter1d(g, 2 * w + 1), w)
    k = signal.lfilter([1 - 0.9996], [1, -0.9996], g - 1) + 1
    return x * np.minimum(g, k)[:, None]


made = {}
def save(name, x, loud, short=True, rate=128, mono=False, kind='fx'):
    """Set the loudness, catch peaks, write the MP3. The game's mixer relies on these levels."""
    x = x * db(loud - lufs(x, short)); x = limit(x)
    if mono: x = x.mean(1, keepdims=True)
    os.makedirs(OUT, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-b:a', f'{rate}k', os.path.join(OUT, name + '.mp3')], input=x.astype(np.float32).tobytes(), check=True)
    made[name] = dict(kind=kind, secs=round(len(x) / SR, 2), loud=round(float(lufs(np.repeat(x, 2, 1) if mono else x, short)), 1), peak=round(20 * np.log10(np.abs(x).max()), 1))
    print(f"{name:16s}{made[name]}")


def loop(x, secs, seam=3):
    """A bed the mixer overlaps with itself: fades over the seam at both ends."""
    x = x[:int(secs * SR)]
    return fade(x, seam, seam)


def stretch(x, secs, grain=0.6):
    """Make a longer texture by laying random, overlapping pieces of a recording end to end."""
    n, g = int(secs * SR), int(min(grain, len(x) / SR * 0.8) * SR); out = np.zeros((n + g, 2)); w = np.sin(np.linspace(0, np.pi, g))[:, None]
    for i in range(0, n, g // 2):
        k = rng.integers(0, len(x) - g); out[i:i + g] += x[k:k + g] * w
    return out[:n]


# ---------- sampled instruments ----------
NOTE = re.compile(r'_([A-G])(#|b)?(-?\d)[_.]')
def pitch(x, near):
    """The real pitch of a note, looked for around the one its file name claims (any octave)."""
    m = x[int(0.12 * SR):int(0.9 * SR)].mean(1)
    if len(m) < 6000: m = x[:, 0]
    n = 1 << 18; S = np.abs(np.fft.rfft(m * np.hanning(len(m)), n)); f = np.fft.rfftfreq(n, 1 / SR)
    best = None
    for o in (-1, 0, 1, 2):
        c = near * 2 ** o
        k = (f > c * 0.955) & (f < c * 1.047)
        if k.any():
            i = np.argmax(S[k]); v = S[k][i]
            if best is None or v > best[0] * (1.0 if o <= 0 else 3.0): best = (v, f[k][i])
    return best[1]


class Inst:
    def __init__(self, folder, pick='', octave=1):  # both libraries call middle C "C3"
        self.notes = {}
        d = where(os.path.join('inst', folder))
        for f in sorted(os.listdir(d)):
            m = NOTE.search(f)
            if not m or not re.search(pick, f): continue
            n = 'C D EF G A B'.index(m[1]) + (m[2] == '#') - (m[2] == 'b') + 12 * (int(m[3]) + 1)
            self.notes.setdefault(n + 12 * octave, []).append(os.path.join('inst', folder, f))
        self.tuned, self.k = {}, 0
        assert self.notes, folder

    def play(self, note, secs=None, attack=0.0, release=0.25):
        near = min(self.notes, key=lambda n: (abs(n - note), n))
        fs = self.notes[near]; self.k += 1; f = fs[self.k % len(fs)]
        if f not in self.tuned:
            x = peak(trim(load(f)), -6); want = 440 * 2 ** ((near - 69) / 12); got = pitch(x, want)
            off = 12 * np.log2(got / want); off -= 12 * round(off / 12); self.tuned[f] = (x, off if abs(off) < 0.5 else 0)
        x, off = self.tuned[f]
        x = speed(x, 2 ** ((note - near - off) / 12))
        if secs:
            n = int((secs + release) * SR)
            if len(x) < n:  # hold the note by crossfading its middle onto itself
                a, b = int(len(x) * 0.35), int(len(x) * 0.75); w = int((b - a) * 0.4); mid = x[a:b]
                y = x[:b].copy()
                while len(y) < n:
                    r = np.linspace(0, 1, w)[:, None]; y[-w:] = y[-w:] * np.sqrt(1 - r) + mid[:w] * np.sqrt(r); y = np.vstack([y, mid[w:]])
                x = y
            x = fade(x[:n], max(attack, 0.003), release)
        elif attack: x = fade(x, attack, 0.02)
        return x
