"""python stamp.py : write the fingerprints of public/ll into the scripts that fetch it (browsers keep those files until they change)"""
import hashlib, re
from pathlib import Path
P = Path(__file__).resolve().parents[2] / 'public'
def stamp(js, name, files):
    h = hashlib.sha1()
    for f in files: h.update(f.name.encode()); h.update(f.read_bytes())
    p = P / 'js' / js; t, n = re.subn(rf"const {name} = '\w*'", f"const {name} = '{h.hexdigest()[:10]}'", p.read_text(), count=1); assert n == 1; p.write_text(t); print(js, h.hexdigest()[:10])
sound = lambda f: f.suffix == '.pak' or f.name == 'sound.json'
all_ = sorted((P / 'll').iterdir())
stamp('look-lastlight.js', 'ART', [f for f in all_ if not sound(f)]); stamp('ll-sound.js', 'SND', [f for f in all_ if sound(f)])
