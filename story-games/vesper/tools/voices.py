#!/usr/bin/env python3
"""Record every line that has no clip yet: python3 tools/voices.py   (Edge neural voices, free; needs edge-tts and ffmpeg)

One fixed voice per character, so nobody's accent ever changes. Restart the server afterwards: it reads timing.json at start.
"""
import asyncio, json, subprocess, sys, tempfile
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'voice'
# voice, rate %, pitch Hz. Ada and Emil are brother and sister, so they share an accent.
CAST = {
    'ADA': ('en-IE-EmilyNeural', -6, -6),
    'EMIL': ('en-IE-ConnorNeural', -2, 0),
    'PIA': ('en-US-AnaNeural', -8, 0),
    'DAHL': ('en-GB-OliverNeural', -14, -12),
    'JANEK': ('en-NZ-MitchellNeural', 0, 8),
    'BRUNO': ('en-US-RogerNeural', -8, -10),
    'MARTA': ('en-AU-NatashaNeural', -10, -8),
    'ODILE': ('en-GB-HollieNeural', -12, -14),
}
MOOD = {'angry': (6, 3), 'afraid': (9, 5), 'shock': (4, 5), 'sad': (-9, -3), 'tired': (-9, -4), 'warm': (-1, 2), 'worry': (2, 1), 'stern': (-4, -3), 'sly': (-3, 3)}

LIST = """
const {playthrough}=require('./tools/playthrough'),S=require('./story'),{voiceKey}=require('./story/key');
const all={};const add=(l,m)=>all[voiceKey(l.who,l.text)]={who:l.who,text:l.text,mood:l.d.mood||''};
const {Party}=require('./engine');const d=Party.prototype.direct;Party.prototype.direct=function(){add(this.cur.lines[this.cur.i]);return d.call(this)};
for(let i=1;i<20000;i++)playthrough(i);
// what they say to the players afterwards
for(const [who,c] of Object.entries(require('./story/character').cast))for(const text of c.says)add({who,text,d:{}});
console.log(JSON.stringify(all));
"""


async def record(key, line, gate, tmp):
    voice, rate, pitch = CAST[line['who']]
    r, p = MOOD.get(line['mood'], (0, 0))
    raw = tmp / f'{key}.mp3'
    async with gate:
        for attempt in range(7):
            try:
                await edge_tts.Communicate(line['text'], voice, rate=f'{rate + r:+d}%', pitch=f'{pitch + p:+d}Hz').save(str(raw))
                break
            except Exception as e:
                if attempt == 6:
                    raise
                await asyncio.sleep(3 + attempt * 8)
    trim = 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(raw), '-af', f'{trim},areverse,{trim},areverse,loudnorm=I=-17:TP=-1.5:LRA=9',
                    '-ar', '44100', '-ac', '1', '-b:a', '112k', str(OUT / f'{key}.mp3')], check=True)
    print(line['who'], line['text'][:70], flush=True)


def script():
    return json.loads(subprocess.run(['node', '-e', LIST], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


async def main():
    lines = script()
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('*.mp3'):
        if old.stem not in lines:
            old.unlink()
    gate = asyncio.Semaphore(2)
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
