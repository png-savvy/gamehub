"""python3 tools/audio/build.py [score|places|river|voices]   Renders public/audio from the recordings listed in SOURCES.md."""
import sys
import kit

PATH = kit.os.path.join(kit.OUT, 'audio.json')
old = kit.json.load(open(PATH)) if kit.os.path.exists(PATH) else {'files': {}, 'loops': {}}
part = sys.argv[1] if len(sys.argv) > 1 else ''
if part in ('', 'score'):
    import score
    old['loops'] = score.build()
if part in ('', 'places'):
    import places
    places.build()
if part in ('', 'river'):
    import river
    river.build()
gain = {}
for f in sorted(kit.os.listdir(v := kit.os.path.join(kit.OUT, '..', 'voice'))):
    if f.endswith('.mp3'):
        x = kit.load(kit.os.path.abspath(kit.os.path.join(v, f)))
        gain[f[:-4]] = round(float(-20 - kit.lufs(x)), 1)  # everybody speaks at the same level
kit.json.dump({'loops': old['loops'], 'files': {**old['files'], **kit.made}, 'voices': gain}, open(PATH, 'w'), indent=1)
print('voices', min(gain.values()), max(gain.values()))
if part != 'voices': print('\n'.join(sorted(u for u in kit.used if u[0] != '/')), file=open('/tmp/used-sources.txt' if len(sys.argv) < 3 else sys.argv[2], 'w'))
