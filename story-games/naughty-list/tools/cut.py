"""Cut one recording of several lines into its lines. Whisper finds where each line's words are; the cut goes in the longest quiet between them."""
import difflib, io, re, threading, wave

import numpy as np

lock, model = threading.Lock(), None
bare = lambda s: re.sub(r'[^a-z0-9 ]', '', s.lower().replace('-', ' ').replace('|', ' ').replace("'", '').replace('’', '')).split()


def heard(path):
    global model
    with lock:
        if model is None:
            from faster_whisper import WhisperModel
            model = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4)
        out = []
        for part in model.transcribe(path, beam_size=3, word_timestamps=True, condition_on_previous_text=False)[0]:
            for w in part.words:
                out += [(x, w.start, w.end) for x in bare(w.word)]
        return out


def cut(path, lines, again=True):
    """The lines as wav files, in order; None for one that isn't clearly there."""
    path = path if hasattr(path, 'read') else str(path)
    with wave.open(path) as f:
        rate, data = f.getframerate(), np.frombuffer(f.readframes(f.getnframes()), np.int16)
        if f.getnchannels() == 2:
            data = data[::2]
    if hasattr(path, 'seek'):
        path.seek(0)
    said, want = heard(path), [(w, i) for i, l in enumerate(lines) for w in bare(l)]
    span, hits = [None] * len(lines), [0] * len(lines)
    for m in difflib.SequenceMatcher(None, [w for w, _ in want], [w for w, *_ in said], autojunk=False).get_matching_blocks():
        for j in range(m.size):
            i, (_, a, b) = want[m.a + j][1], said[m.b + j]
            hits[i] += 1
            span[i] = (span[i][0], b) if span[i] else (a, b)
    step = rate // 100
    loud = np.sqrt(np.convolve(np.square(data[:len(data) // step * step].astype(float)).reshape(-1, step).mean(1), np.ones(3) / 3, 'same'))
    quiet = loud < max(60, np.percentile(loud, 90) * 0.03)

    def between(a, b):
        """The middle of the longest quiet from a to b, in seconds, and how long it is."""
        best, run = (0, (a + b) / 2), 0
        for n in range(max(0, int(a * 100)), min(len(quiet), int(b * 100) + 1)):
            run = run + 1 if quiet[n] else 0
            if run > best[0]:
                best = (run, (n - run / 2) / 100)
        return best[1], best[0] / 100

    edges = [(0, 1)]
    for i in range(len(lines) - 1):
        edges.append(between(span[i][1] - 0.4, span[i + 1][0] + 0.4) if span[i] and span[i + 1] else (None, 0))
    edges.append((len(data) / rate, 1))
    out = []
    for i, l in enumerate(lines):
        (a, qa), (b, qb) = edges[i], edges[i + 1]
        if a is None or b is None or min(qa, qb) < 0.18 or hits[i] < 0.7 * len(bare(l)) or b <= a:
            out.append(None)
            continue
        f = io.BytesIO()
        with wave.open(f, 'wb') as w:
            w.setnchannels(1), w.setsampwidth(2), w.setframerate(rate)
            w.writeframes(data[int(a * rate):int(b * rate)].tobytes())
        out.append(f.getvalue())
    # lines it lost: listen once more to just that stretch, from the last good cut to the next
    i = 0
    while again and i < len(lines):
        j = i
        while j < len(lines) and out[j] is None:
            j += 1
        if j > i and j - i < len(lines) and edges[i][0] is not None and edges[j][0] is not None and edges[j][0] > edges[i][0]:
            f = io.BytesIO()
            with wave.open(f, 'wb') as w:
                w.setnchannels(1), w.setsampwidth(2), w.setframerate(rate)
                w.writeframes(data[int(edges[i][0] * rate):int(edges[j][0] * rate)].tobytes())
            f.seek(0)
            out[i:j] = cut(f, lines[i:j], False)
        i = j + 1
    return out
