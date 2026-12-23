#!/usr/bin/env python3
"""Record every line in lines.json and cast the playing set in public/voice/.

  node tools/lines.js > lines.json
  python3 tools/voices.py lines.json                       # Edge neural voices (free, placeholder quality)
  GEMINI_KEY_FILE=... python3 tools/voices.py lines.json --engine gemini [--rpm 3]   # studio voices; --rpm paces a free-tier key
  GEMINI_KEY_FILE=... python3 tools/voices.py lines.json --audition         # hear each character's candidate voices first
  python3 tools/voices.py lines.json --cast-only           # just rebuild public/voice/ from the takes

Every clip is a take in public/voice/takes/<engine>/<voice>/<key>.mp3: one folder is one voice with one accent.
Casting then copies, for each character, ONE folder into public/voice/: the studio folder of their current Gemini voice if it
holds every line they speak, otherwise their Edge folder. A character never switches voice or accent mid-game, so studio
voices appear a whole character at a time. Gemini runs are pinned to one model (GEMINI_TTS_MODEL) for the same reason, and a
clip is only kept if it was read with the full character direction (accent included).
Existing takes are kept unless --force. Every take is trimmed, loudness-matched, and run through the radio or thought filter.
"""
import asyncio, base64, json, os, shutil, subprocess, sys, tempfile, time, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'voice'
TAKES = OUT / 'takes'
TAKES.mkdir(parents=True, exist_ok=True)

# Edge: voice, base rate%, base pitchHz. Direction pace/volume/emotion nudge rate and pitch, never the voice.
EDGE = {
    'ROSA': ('en-US-AvaMultilingualNeural', -1, 3),
    'TEO': ('en-US-AndrewMultilingualNeural', 10, 16),
    'SAM': ('en-NG-AbeoNeural', -4, -2),
    'GRANT': ('en-US-BrianMultilingualNeural', 5, 2),
    'VARGAS': ('en-US-ChristopherNeural', -11, -6),
    'BRITO': ('en-US-SteffanNeural', -6, -3),
    'LUZ': ('en-US-EmmaMultilingualNeural', 2, -2),
    'ANA': ('en-US-MichelleNeural', -8, -5),
}
# One model for the whole cast: a different model reads the same voice with a different accent.
GEMINI_MODEL = os.environ.get('GEMINI_TTS_MODEL', 'gemini-2.5-flash-preview-tts')


def take_dir(engine, line):
    if engine == 'edge':
        return TAKES / 'edge' / EDGE[line['who']][0]
    return TAKES / GEMINI_MODEL / line['voice']


RADIO = 'highpass=f=320,lowpass=f=3000,acompressor=threshold=-18dB:ratio=6,volume=1.4'
THOUGHT = 'aecho=0.8:0.7:40:0.25,volume=0.92'


def finish(src, dst, line):
    chain = ['silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05',
             'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12', 'areverse']
    if line.get('radio'):
        chain.append(RADIO)
    if line.get('thought'):
        chain.append(THOUGHT)
    # Acoustic intimacy / projection from per-line volume direction
    vol = (line.get('volume') or '').lower()
    if vol in ('whisper', 'soft') and not line.get('radio'):
        chain.append('equalizer=f=220:t=q:w=1.2:g=2.5,lowpass=f=6800')
    elif vol in ('loud', 'shouted') and not line.get('radio'):
        chain.append('equalizer=f=2400:t=q:w=1.4:g=2.5')
    target_i = '-18' if vol == 'whisper' else ('-15' if vol in ('loud', 'shouted') else '-16')
    chain.append(f'loudnorm=I={target_i}:TP=-1.5:LRA=9')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(src), '-af', ','.join(chain),
                    '-ar', '44100', '-ac', '1', '-b:a', '128k', str(dst)], check=True)


def duration(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)],
                       capture_output=True, text=True, check=True)
    return round(float(r.stdout.strip()) * 1000)


def edge_prosody(line):
    voice, r, p = EDGE[line['who']]
    pace = (line.get('pace') or '').lower()
    vol = (line.get('volume') or '').lower()
    emo = (line.get('emotion') or '').lower()
    if pace in ('fast', 'rushed', 'urgent'):
        r += 9
    elif pace in ('slow', 'measured', 'halting'):
        r -= 8
    if vol in ('whisper', 'soft'):
        r -= 4
        p -= 2
    elif vol in ('loud', 'shouted'):
        r += 4
        p += 3
    if any(k in emo for k in ('teas', 'bright', 'amused', 'playful', 'grin', 'jok', 'proud', 'eager')):
        p += 3
        r += 3
    elif any(k in emo for k in ('grief', 'solemn', 'grave', 'quiet', 'weary', 'tired', 'sad', 'tender', 'affection')):
        p -= 2
        r -= 4
    elif any(k in emo for k in ('fear', 'panic', 'terrified', 'urgent', 'desperat', 'alarm', 'shock')):
        p += 4
        r += 6
    elif any(k in emo for k in ('cold', 'menac', 'flat', 'blunt', 'firm', 'guarded', 'stung', 'hurt')):
        p -= 3
        r -= 3
    if line.get('thought'):
        r -= 6
        p -= 2
    r = max(-22, min(22, r))
    p = max(-14, min(16, p))
    vol_s = '-10%' if vol == 'whisper' else ('-4%' if vol == 'soft' else ('+8%' if vol in ('loud', 'shouted') else '+0%'))
    return voice, f'{r:+d}%', f'{p:+d}Hz', vol_s


async def edge(key, line, tmp):
    import edge_tts
    voice, rate, pitch, volume = edge_prosody(line)
    raw = tmp / (key + '.edge.mp3')
    await edge_tts.Communicate(line['text'], voice, rate=rate, pitch=pitch, volume=volume).save(str(raw))
    return raw


def gemini(key, line, tmp, api_key):
    # The direction (character, accent, this line's acting) rides in a system instruction, so it shapes the reading
    # without ever being spoken. lines.js builds it from direction/bible.js and direction/ch*.json.
    if not line.get('prompt') or not line.get('voice'):
        raise RuntimeError(f'{key}: no voice or direction in lines.json; rebuild it with tools/lines.js')
    body = {
        'systemInstruction': {'parts': [{'text': line['prompt']}]},
        'contents': [{'parts': [{'text': line['text']}]}],
        'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': line['voice']}}}},
    }
    req = urllib.request.Request(
        f'https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent',
        data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': api_key})
    with urllib.request.urlopen(req, timeout=120) as r:
        data = json.loads(r.read())
    part = data['candidates'][0]['content']['parts'][0]['inlineData']
    raw = tmp / (key + '.gemini.wav')
    blob = base64.b64decode(part['data'])
    if blob[:4] == b'RIFF':
        raw.write_bytes(blob)
    else:
        pcm = tmp / (key + '.pcm')
        pcm.write_bytes(blob)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', str(pcm), str(raw)], check=True)
    # A clip far longer than the words need means the model said something extra: refuse it.
    words = len(line['text'].split())
    secs = duration(raw) / 1000
    if secs > 1.2 + words * 0.75:
        raise RuntimeError(f'{key}: {secs:.1f}s for {words} words, probably read something extra')
    return raw


def audition(lines, api_key):
    """Each character's candidate voices reading two of their own lines: public/voice/audition/index.html."""
    bible = json.loads(subprocess.run(['node', '-e', "const b=require('./direction/bible');process.stdout.write(JSON.stringify(b.CHARACTERS))"],
                                      cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    out = OUT / 'audition'
    out.mkdir(exist_ok=True)
    rows = []
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        for who, c in bible.items():
            mine = [(k, l) for k, l in lines.items() if l['who'] == who and not l.get('radio') and len(l['text'].split()) >= 7] or \
                   [(k, l) for k, l in lines.items() if l['who'] == who]
            mine.sort(key=lambda kl: -len(kl[1]['text']))
            picks = mine[:2]
            cells = []
            for name in c['voice']['candidates']:
                clips = []
                for i, (k, l) in enumerate(picks):
                    dst = out / f'{who}_{name}_{i}.mp3'
                    if not dst.exists():
                        try:
                            raw = gemini(f'{who}_{name}_{i}', dict(l, voice=name), tmp, api_key)
                            finish(raw, dst, l)
                        except Exception as e:  # noqa: BLE001 - shown on the page
                            print(who, name, e)
                            continue
                    clips.append(f'<audio controls preload="none" src="{dst.name}"></audio>')
                cells.append(f'<td><b>{name}</b>{" (cast)" if name == c["voice"]["gemini"] else ""}<br>{"<br>".join(clips)}</td>')
            lines_html = '<br>'.join(l['text'] for _, l in picks)
            rows.append(f'<tr><th>{c["name"]}<small>{c["voice"]["why"]}</small><i>{lines_html}</i></th>{"".join(cells)}</tr>')
            print('auditioned', who, flush=True)
    (out / 'index.html').write_text(
        '<!doctype html><meta charset="utf-8"><title>Canopy voice audition</title><style>body{font:14px system-ui;background:#111;color:#eee;padding:20px}'
        'th{text-align:left;vertical-align:top;width:34%;padding:10px}th small{display:block;color:#aaa;font-weight:400;margin:4px 0}th i{color:#cfc;font-weight:400}'
        'td{vertical-align:top;padding:10px;border-left:1px solid #333}audio{width:220px;margin-top:6px}tr{border-bottom:1px solid #333}</style>'
        '<h1>Voice audition</h1><p>Each character reads two of their own lines in each candidate voice. Pick by ear, then set <code>gemini</code> in direction/bible.js.</p>'
        f'<table>{"".join(rows)}</table>')
    print('open', out / 'index.html', '(or /voice/audition/index.html on the running server)')


def cast(lines):
    """Copy one take folder per character into public/voice/ and write timing.json and engines.json."""
    by_who = {}
    for k, l in lines.items():
        by_who.setdefault(l['who'], []).append(k)
    engines, timing = {}, {}
    for who, keys in sorted(by_who.items()):
        studio = take_dir('gemini', lines[keys[0]])
        edge_dir = take_dir('edge', lines[keys[0]])
        have = sum((studio / (k + '.mp3')).exists() for k in keys)
        src, tag = (studio, f'gemini:{GEMINI_MODEL}:{lines[keys[0]]["voice"]}') if have == len(keys) else (edge_dir, f'edge:{edge_dir.name}')
        missing = 0
        for k in keys:
            f = src / (k + '.mp3')
            if not f.exists():
                missing += 1
                continue
            shutil.copyfile(f, OUT / (k + '.mp3'))
            engines[k] = tag
            timing[k] = duration(f)
        print(f'{who:7s} {tag:58s} studio takes {have}/{len(keys)}' + (f'  MISSING {missing}' if missing else ''))
    for f in OUT.glob('*.mp3'):
        if f.stem not in timing:
            f.unlink()
    (OUT / 'timing.json').write_text(json.dumps(timing, sort_keys=True))
    (OUT / 'engines.json').write_text(json.dumps(engines, sort_keys=True))
    print('cast', len(timing), 'of', len(lines), 'lines')


async def main():
    src = Path(sys.argv[1])
    lines = json.loads(src.read_text())
    if '--cast-only' in sys.argv:
        return cast(lines)
    if '--audition' in sys.argv:
        return audition(lines, Path(os.environ['GEMINI_KEY_FILE']).read_text().strip())
    engine = 'gemini' if '--engine' in sys.argv and sys.argv[sys.argv.index('--engine') + 1] == 'gemini' else 'edge'
    force = '--force' in sys.argv
    rpm = float(sys.argv[sys.argv.index('--rpm') + 1]) if '--rpm' in sys.argv else 0
    api_key = Path(os.environ['GEMINI_KEY_FILE']).read_text().strip() if engine == 'gemini' else None
    sem = asyncio.Semaphore(1 if rpm else (8 if engine == 'edge' else 4))
    failed, quota = [], []
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)

        async def one(key, line):
            folder = take_dir(engine, line)
            dst = folder / (key + '.mp3')
            if (dst.exists() and not force) or quota:
                return
            folder.mkdir(parents=True, exist_ok=True)
            async with sem:
                for attempt in range(3):
                    try:
                        raw = await edge(key, line, tmp) if engine == 'edge' else await asyncio.to_thread(gemini, key, line, tmp, api_key)
                        await asyncio.to_thread(finish, raw, dst, line)
                        if rpm:
                            await asyncio.sleep(60 / rpm)
                        return
                    except urllib.error.HTTPError as e:
                        err = e
                        if e.code == 429 and 'PerDay' in e.read().decode('utf-8', 'ignore'):
                            quota.append(key)  # daily quota gone: stop asking, the takes so far are kept
                            return
                        await asyncio.sleep(max(60 / rpm if rpm else 0, 2 + attempt * 4))
                    except Exception as e:  # noqa: BLE001 - retried, then reported
                        err = e
                        await asyncio.sleep(2 + attempt * 4)
                failed.append((key, str(err)[:160]))

        # lines.json lists lines in the order playthroughs first meet them, so a slow run fills the opening first.
        tasks = [one(k, v) for k, v in lines.items()]
        for i in range(0, len(tasks), 40):
            await asyncio.gather(*tasks[i:i + 40])
            print(f'{min(i + 40, len(tasks))}/{len(tasks)}', flush=True)
    if quota:
        print('daily quota reached; run again tomorrow to continue')
    print('failed', len(failed))
    for k, e in failed[:20]:
        print(' ', k, e)
    cast(lines)


if __name__ == '__main__':
    asyncio.run(main())
