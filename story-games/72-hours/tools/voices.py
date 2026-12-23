#!/usr/bin/env python3
"""Record every line that has no clip yet: python3 tools/voices.py [--again WHO]   (Edge neural voices, free; needs edge-tts, ffmpeg)

One fixed voice per character, so nobody's accent ever changes. Rosa and Teo grew up in the same
town, so they share an accent: Filipino English, which is clear and at home with Spanish names. (Spanish voices reading
English were tried: one word in six of Rosa's was misheard.) Each part of a line between "|" beats is its own take.
Afterwards: python3 tools/audio/build.py voices (evens the levels), and restart the server (it reads timing.json at start).
"""
import asyncio, json, re, subprocess, sys, tempfile
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'voice'
# voice, rate %, pitch Hz
CAST = {
    'ROSA': ('en-PH-RosaNeural', -3, -12),
    'TEO': ('en-PH-JamesNeural', 5, 14),
    'SAM': ('en-NG-AbeoNeural', -4, -2),
    'GRANT': ('en-US-BrianMultilingualNeural', 5, 2),
    'LUZ': ('en-US-EmmaMultilingualNeural', 2, -2),
    'BRITO': ('en-US-SteffanNeural', -8, -8),
    'VARGAS': ('en-GB-RyanNeural', -14, -14),
    'ANA': ('en-SG-LunaNeural', -9, -16),
    'RUIZ': ('en-US-RogerNeural', -10, -10),
}
MOOD = {'angry': (6, 4), 'afraid': (11, 9), 'shock': (4, 7), 'sad': (-10, -5), 'tired': (-10, -6), 'warm': (-1, 3), 'worry': (1, 2), 'stern': (-3, -4), 'sly': (-4, 3), 'calm': (-2, 0)}
BEAT = 0.42  # seconds of silence for a "|"


# Names, spelled so that every voice says them the same way. Never shown.
SAY = {'Teo': 'Tayo', 'Lume': 'Loomay', 'Señor': 'Senyor', 'Peña': 'Penya'}


def script():
    return json.loads(subprocess.run(['node', 'tools/every.js'], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


async def take(text, voice, rate, pitch, path):
    for attempt in range(4):
        try:
            return await edge_tts.Communicate(text, voice, rate=f'{rate:+d}%', pitch=f'{pitch:+d}Hz').save(str(path))
        except Exception:
            if attempt == 3:
                raise
            await asyncio.sleep(2 + attempt * 3)


async def record(key, line, gate, tmp):
    voice, rate, pitch = CAST[line['who']]
    r, p = MOOD[line['mood']]
    parts = [t.strip() for t in line['say'].split('|')]
    async with gate:
        for i, t in enumerate(parts):
            await take(re.sub('|'.join(SAY), lambda m: SAY[m[0]], t), voice, rate + r, pitch + p, tmp / f'{key}_{i}.mp3')
    trim = 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04'
    graph = ''.join(f'[{i}:a]{trim},areverse,{trim},areverse,aresample=44100,apad=pad_dur={BEAT if i < len(parts) - 1 else 0.05},asetpts=N/SR/TB[p{i}];' for i in range(len(parts)))
    graph += ''.join(f'[p{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1,asetpts=N/SR/TB,loudnorm=I=-17:TP=-1.5:LRA=9[o]'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *sum((['-i', str(tmp / f'{key}_{i}.mp3')] for i in range(len(parts))), []), '-filter_complex', graph, '-map', '[o]',
                    '-ar', '44100', '-ac', '1', '-b:a', '112k', str(OUT / f'{key}.mp3')], check=True)


async def main():
    lines = script()
    again = sys.argv[sys.argv.index('--again') + 1] if '--again' in sys.argv else ''
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('*.mp3'):
        if old.stem not in lines or lines[old.stem]['who'] == again:
            old.unlink()
    gate = asyncio.Semaphore(4)
    with tempfile.TemporaryDirectory() as t:
        await asyncio.gather(*(record(k, l, gate, Path(t)) for k, l in lines.items() if not (OUT / f'{k}.mp3').exists()))
    timing = {}
    for k in sorted(lines):
        r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(OUT / f'{k}.mp3')], capture_output=True, text=True, check=True)
        timing[k] = round(float(r.stdout) * 1000)
    (OUT / 'timing.json').write_text(json.dumps(timing, indent=0))
    print(len(timing), 'clips,', round(sum(timing.values()) / 60000, 1), 'minutes')


if __name__ == '__main__':
    asyncio.run(main())
