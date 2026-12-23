#!/usr/bin/env python3
"""Resumable free-tier (or billed) Gemini Studio TTS drip generator for Canopy.

Pinned strictly to `gemini-2.5-flash-preview-tts` with one locked accent/register
cue per character so every character keeps ONE consistent voice and accent across
all 722 lines. Saves progress after every clip and exits cleanly on daily quota 429.
"""
import base64
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KEY_FILE = Path(os.environ.get('GEMINI_KEY_FILE', '/home/savvy/.config/canopy/gemini.key'))
VOICE_DIR = ROOT / 'public' / 'voice'
VOICES_JSONL = ROOT / 'direction' / 'gemini' / 'voices.jsonl'
REVIEW_JSON = ROOT / 'public' / 'review-data.json'
TIMING_FILE = VOICE_DIR / 'timing.json'
ENGINES_FILE = VOICE_DIR / 'engines.json'

# Single model family = 100% consistent voice & accent per character
MODEL = 'gemini-2.5-flash-preview-tts'

# Locked accent + register cues for all 8 characters
SHORT_CUE = {
    'ROSA': 'warm, grounded 34-year-old Colombian woman bush pilot with a light Colombian Spanish accent',
    'TEO': 'bright, youthful 17-year-old Amazonian teenage boy with a light Amazonian Spanish accent',
    'SAM': 'deep, warm, unhurried 56-year-old Nigerian doctor with a rich educated Nigerian accent',
    'GRANT': 'nervous, fast-talking 45-year-old American corporate accountant with a General American Ohio accent',
    'VARGAS': 'calm, slow, courteous, menacing 60-year-old Latin American boss with an educated upper-class Latin American Spanish accent',
    'BRITO': 'deep, heavy, blunt 40-year-old masculine enforcer with a thick rural Latin American Spanish accent',
    'LUZ': 'warm, motherly 60-year-old Latin American radio operator with a warm Latin American Spanish accent',
    'ANA': 'hoarse, proud, fever-weakened 50-year-old Indigenous Amazonian mother with an Amazonian Spanish accent',
}

RADIO_AF = 'highpass=f=320,lowpass=f=3000,acompressor=threshold=-18dB:ratio=6,volume=1.35'
THOUGHT_AF = 'aecho=0.8:0.7:40:0.25,volume=0.92'


def ffprobe_ms(path: Path) -> int:
    out = subprocess.check_output(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)],
        text=True,
    ).strip()
    return round(float(out) * 1000)


def master_clip(raw_wav: Path, dst_mp3: Path, radio: bool, thought: bool) -> int:
    chain = [
        'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04',
        'areverse',
        'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.10',
        'areverse',
    ]
    if radio:
        chain.append(RADIO_AF)
    if thought:
        chain.append(THOUGHT_AF)
    chain.append('loudnorm=I=-16:TP=-1.5:LRA=9')
    subprocess.run(
        [
            'ffmpeg', '-loglevel', 'error', '-y', '-i', str(raw_wav),
            '-af', ','.join(chain),
            '-ar', '44100', '-ac', '1', '-b:a', '128k', str(dst_mp3),
        ],
        check=True,
    )
    return ffprobe_ms(dst_mp3)


def build_queue(all_rows):
    by_key = {r['key']: r for r in all_rows}
    order, seen = [], set()

    def add(k):
        if k in by_key and k not in seen:
            seen.add(k)
            order.append(by_key[k])

    if REVIEW_JSON.exists():
        rev = json.loads(REVIEW_JSON.read_text())
        for c in rev.get('cast', []):
            if c.get('samples'):
                add(c['samples'][0]['key'])
        for sc in rev.get('scenes', []):
            for l in sc.get('lines', []):
                add(l['key'])
        for c in rev.get('cast', []):
            for s in c.get('samples', []):
                add(s['key'])

    for r in all_rows:
        add(r['key'])
    return order


def call_gemini_tts(api_key: str, row: dict, tmp_dir: Path, minimal_cue: bool = False) -> Path:
    cue = SHORT_CUE.get(row['who'], '')
    emo = ''
    if not minimal_cue:
        for line in row.get('system', '').splitlines():
            if line.startswith('This line:'):
                emo = line.replace('This line:', '').strip().split('.')[0]
                break
    prompt_text = f"Speak as a {cue}, {emo}: {row['text']}" if emo else f"Speak as a {cue}: {row['text']}"

    body = {
        'contents': [{'parts': [{'text': prompt_text}]}],
        'generationConfig': {
            'responseModalities': ['AUDIO'],
            'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': row['voice']}}},
        },
    }
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent'
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode('utf-8'),
        headers={'Content-Type': 'application/json', 'x-goog-api-key': api_key},
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        data = json.loads(resp.read().decode('utf-8'))

    blob = None
    for cand in data.get('candidates', []):
        for part in cand.get('content', {}).get('parts', []):
            inline = part.get('inlineData') or part.get('inline_data')
            if inline and inline.get('data'):
                blob = base64.b64decode(inline['data'])
                break
        if blob:
            break
    if not blob:
        raise RuntimeError('empty audio payload')

    raw_wav = tmp_dir / f"{row['key']}.wav"
    if blob[:4] == b'RIFF':
        raw_wav.write_bytes(blob)
    else:
        pcm = tmp_dir / f"{row['key']}.pcm"
        pcm.write_bytes(blob)
        subprocess.run(
            ['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', str(pcm), str(raw_wav)],
            check=True,
        )

    words = max(1, len(row['text'].split()))
    secs = ffprobe_ms(raw_wav) / 1000.0
    max_secs = 1.6 + words * 0.78
    if secs > max_secs or secs < 0.35:
        raise RuntimeError(f"duration sanity fail: {secs:.2f}s for {words} words (limit {max_secs:.1f}s)")
    return raw_wav


def sync_review_json(engines: dict, timings: dict):
    if not REVIEW_JSON.exists():
        return
    rev = json.loads(REVIEW_JSON.read_text())
    gem_count = sum(1 for v in engines.values() if v == 'gemini-2.5')
    rev['stats']['geminiVoicesReady'] = gem_count
    rev['stats']['voiceMode'] = f'gemini-2.5 ({gem_count}/722 studio clips)'
    for sc in rev.get('scenes', []):
        for l in sc.get('lines', []):
            k = l['key']
            if k in engines:
                l['voiceEngine'] = engines[k]
            if k in timings:
                l['durationMs'] = timings[k]
    REVIEW_JSON.write_text(json.dumps(rev, indent=2))


def main():
    if not KEY_FILE.exists():
        print(f'ERROR: missing key file {KEY_FILE}', flush=True)
        sys.exit(1)
    api_key = KEY_FILE.read_text().strip()
    all_rows = [json.loads(line) for line in VOICES_JSONL.read_text().splitlines() if line.strip()]
    queue = build_queue(all_rows)
    timings = json.loads(TIMING_FILE.read_text()) if TIMING_FILE.exists() else {}
    engines = json.loads(ENGINES_FILE.read_text()) if ENGINES_FILE.exists() else {}

    todo = [r for r in queue if engines.get(r['key']) != 'gemini-2.5']
    print(f'Gemini 2.5 TTS drip: {len(all_rows) - len(todo)}/{len(all_rows)} done; {len(todo)} remaining.', flush=True)
    if not todo:
        return

    consec_429 = 0
    made_now = 0
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        for row in todo:
            try:
                raw_wav = call_gemini_tts(api_key, row, tmp, minimal_cue=False)
            except RuntimeError as e:
                if 'duration sanity fail' in str(e):
                    try:
                        raw_wav = call_gemini_tts(api_key, row, tmp, minimal_cue=True)
                    except Exception as e2:
                        print(f'  SKIP {row["key"]}: {e2}', flush=True)
                        continue
                else:
                    print(f'  ERR {row["key"]}: {e}', flush=True)
                    continue
            except urllib.error.HTTPError as e:
                msg = e.read().decode('utf-8', 'ignore')[:220]
                if e.code == 429:
                    consec_429 += 1
                    if 'PerDay' in msg or 'GenerateRequestsPerDay' in msg or consec_429 >= 3:
                        print(f'  DAILY QUOTA 429 on {MODEL} (x{consec_429}): stopping cleanly for today.', flush=True)
                        break
                    print(f'  RPM 429 on {MODEL}: waiting 22s...', flush=True)
                    time.sleep(22)
                    continue
                print(f'  HTTP {e.code}: {msg}', flush=True)
                continue
            except Exception as e:
                print(f'  ERR {row["key"]}: {e}', flush=True)
                continue

            consec_429 = 0
            dst = VOICE_DIR / f"{row['key']}.mp3"
            ms = master_clip(raw_wav, dst, bool(row.get('radio')), bool(row.get('thought')))
            timings[row['key']] = ms
            engines[row['key']] = 'gemini-2.5'
            TIMING_FILE.write_text(json.dumps(timings, indent=2, sort_keys=True))
            ENGINES_FILE.write_text(json.dumps(engines, indent=2, sort_keys=True))
            made_now += 1
            print(f"  OK [{made_now}] {row['who']:6s} ({row['voice']:8s}) {ms:4d}ms | {row['text'][:55]}", flush=True)
            time.sleep(21.0)

    sync_review_json(engines, timings)
    total = sum(1 for v in engines.values() if v == 'gemini-2.5')
    print(f'BATCH DONE: +{made_now} clips | Total gemini-2.5 studio voices: {total}/{len(all_rows)}', flush=True)


if __name__ == '__main__':
    main()
