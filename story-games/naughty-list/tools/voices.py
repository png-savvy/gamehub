#!/usr/bin/env python3
"""Record every line that has no clip yet, with Gemini's voices.

    GEMINI_KEY_FILE=/path/to/key python3 tools/voices.py             the lines that are missing
    ... tools/voices.py --again WHO                                  everything WHO says, once more
    ... tools/voices.py --retake KEY KEY                             these clips, once more
    ... tools/voices.py --timing                                     only write timing.json again (needs no key)
    ... tools/voices.py design                                       make the voices in cast.py that cast.json hasn't got

Google's first paid tier allows 100 requests a day, so a request holds ten lines of one person (LINES=1 for one), and cut.py cuts the recording
apart where the words end (run it with a python that has faster-whisper). A line it can't hear clearly is left out: run it again with LINES=1.

The key (aistudio.google.com) is read from that file, and never kept here. Only the lines and the voice descriptions are sent.
One fixed voice per character, so nobody's accent ever changes, and one take per line, so it is spoken as a person would say it.
How a line is said is its mood, or the note in brackets in the script: WHO sad (very quietly): text. A note is never spoken.
Afterwards: python3 tools/audio/build.py voices (evens the levels), and restart the server (it reads timing.json at start).
"""
import base64, hashlib, json, os, re, subprocess, sys, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from cast import CAST, LIBRARY

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(os.environ.get('VOICE_DIR') or ROOT / 'public' / 'voice')  # VOICE_DIR: record somewhere else until all of them are there
RAW = Path.home() / '.cache' / 'naughty' / 'raw'  # recordings of several lines, before they are cut
IDS = Path(__file__).with_name('cast.json')
API, MODEL = 'https://generativelanguage.googleapis.com/v1beta/', 'gemini-3.8-flash-tts'
MOOD = {'angry': 'angry, raised voice', 'afraid': 'frightened, nervous', 'shock': 'astonished', 'sad': 'sad, quiet, heartfelt', 'tired': 'tired, weary', 'warm': 'warm, smiling',
        'worry': 'worried', 'stern': 'firm, serious', 'sly': 'sly, amused', 'calm': 'relaxed, conversational', 'joy': 'delighted, excited'}
enough = threading.Event()  # the day's quota is used up
PACE = 60 / float(os.environ.get('PER_MINUTE', 6))  # Google's first paid tier allows ten requests a minute, and 100 a day
turn, last = threading.Lock(), [0.0]


def wait_turn():
    with turn:
        time.sleep(max(0, last[0] + PACE + 0.15 - time.time()))
        last[0] = time.time()


def script():
    return json.loads(subprocess.run(['node', 'tools/every.js'], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


def post(path, body):
    key = Path(os.environ['GEMINI_KEY_FILE']).read_text().strip()
    for attempt in range(8):
        if enough.is_set():
            raise RuntimeError('stopped')
        wait_turn()
        try:
            q = urllib.request.Request(API + path, json.dumps(body).encode(), {'x-goog-api-key': key, 'Content-Type': 'application/json'})
            with urllib.request.urlopen(q, timeout=120) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            why = e.read().decode(errors='replace')
            if e.code == 429 and re.search(r'per ?day|PerDay|billing', why):
                enough.set()
                print(why[:600], file=sys.stderr)
            if e.code not in (429, 500, 502, 503, 504):
                raise RuntimeError(f'{e.code} {why[:300]}')
        except (TimeoutError, urllib.error.URLError):
            pass
        time.sleep(min(60, 3 * 2 ** attempt))
    raise RuntimeError('no answer')


def speak(who, lines):
    """One request: a few lines of one person, each with its own way of being said."""
    said = [{'type': 'text', 'text': re.sub(r'\s*\|\s*', ' <short pause> ', l['say']) + (' <long pause>' if l is not lines[-1] else ''),
             'annotations': [{'type': 'speech_metadata', 'style': l['how'] or MOOD[l['mood']]}]} for l in lines]
    r = post('interactions', {'model': MODEL, 'input': [{'type': 'user_input', 'content': said}], 'response_format': {'type': 'audio'},
                              'generation_config': {'speech_config': [{'voice': LIBRARY.get(who) or json.loads(IDS.read_text())[who]}]}})
    return base64.b64decode(next(c['data'] for s in r['steps'] for c in s.get('content', []) if c['type'] == 'audio'))


def save(key, wav):
    trim = 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '-', '-af', f'{trim},areverse,{trim},areverse,aresample=44100,apad=pad_dur=0.06,loudnorm=I=-17:TP=-1.5:LRA=9',
                    '-ar', '44100', '-ac', '1', '-b:a', '112k', str(OUT / f'{key}.mp3')], input=wav, check=True)


def record(batch):
    """batch: [(key, line)], all of one person. Returns what went wrong, if anything."""
    who = batch[0][1]['who']
    raw = RAW / (hashlib.sha1(' '.join(k for k, _ in batch).encode()).hexdigest()[:12] + '.wav')
    try:
        if not raw.exists():  # what has been paid for is kept, and never asked for twice
            RAW.mkdir(parents=True, exist_ok=True)
            raw.write_bytes(speak(who, [l for _, l in batch]))
    except (RuntimeError, StopIteration) as e:
        return [f'{who}, {len(batch)} lines: {e!r}']
    if len(batch) == 1:
        save(batch[0][0], raw.read_bytes())
        raw.unlink()
        return []
    import cut
    clips, bad = cut.cut(raw, [l['say'] for _, l in batch]), []
    for (k, l), wav in zip(batch, clips):
        if wav:
            save(k, wav)
        else:
            bad.append(f'{who} "{l["text"]}": not heard clearly in {raw}')
    return bad


def design():
    ids = json.loads(IDS.read_text()) if IDS.exists() else {}
    for who, (gender, language, words) in CAST.items():
        if who not in ids:
            v = post('voices', {'store': True, 'voice': {'model': MODEL, 'type': 'prompted', 'display_name': who.title(), 'gender': gender, 'language_code': language, 'prompted': {'input': words}}})
            ids[who] = (v.get('voice') or v)['id']
            IDS.write_text(json.dumps(ids, indent=1))


def main(args):
    if args[:1] == ['design']:
        return design()
    lines = script()
    again = args[1] if args[:1] == ['--again'] else ''
    keys = set(args[1:]) if args[:1] == ['--retake'] else set()
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('*.mp3'):
        if old.stem not in lines or lines[old.stem]['who'] == again or old.stem in keys:
            old.unlink()
    todo = [] if args[:1] == ['--timing'] else [(k, l) for k, l in lines.items() if not (OUT / f'{k}.mp3').exists()]
    size, by = int(os.environ.get('LINES', 1 if keys else 10)), {}
    for x in todo:
        by.setdefault(x[1]['who'], []).append(x)
    batches = [v[i:i + size] for v in by.values() for i in range(0, len(v), size)]
    with ThreadPoolExecutor(3) as pool:
        failed = [x for bad in pool.map(record, batches) for x in bad]
    timing = {}
    for k in sorted(lines):
        if (OUT / f'{k}.mp3').exists():
            r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(OUT / f'{k}.mp3')], capture_output=True, text=True, check=True)
            timing[k] = round(float(r.stdout) * 1000)
    (OUT / 'timing.json').write_text(json.dumps(timing, indent=0))
    print(len(timing), 'of', len(lines), 'clips,', round(sum(timing.values()) / 60000, 1), 'minutes')
    if failed:
        sys.exit(f'{len(failed)} failed, for example:\n' + '\n'.join(failed[:5]))


if __name__ == '__main__':
    main(sys.argv[1:])
