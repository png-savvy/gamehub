"""Lays the clip out in time from the chosen takes, and works out every mouth shape. Writes audio/cut.json."""
import json, re
from pathlib import Path
A = Path(__file__).resolve().parent.parent / 'audio'; P = json.loads((A / 'picked.json').read_text()); F = 1 / 12
RULES = [(r'th', 'L'), (r'sh|ch|j|z|s|x|t|d|n|k|g|c|h|y|r', 'I'), (r'oo|ou|ew|w|u', 'U'), (r'ow|oa|o', 'O'), (r'ee|ea|ie|i|e', 'E'), (r'ai|ay|a', 'A'), (r'm|b|p', 'M'), (r'f|v', 'F'), (r'l', 'L')]
NUM = {'412': 'fourtwelve', '200': 'twohundred', '71': 'seventyone', '6': 'six', '40': 'forty', '000': 'thousand'} # the listener writes numbers as figures
def shapes(word):
    word = re.sub(r'\d+', lambda m: NUM.get(m[0], 'one'), word)
    w, out = re.sub('[^a-z]', '', word.lower()), []
    if len(w) > 3 and w.endswith('e'): w = w[:-1]
    while w:
        for r, v in RULES:
            m = re.match(r, w)
            if m: out.append(v) if not out or out[-1] != v else None; w = w[m.end():]; break
        else: w = w[1:]
    return out
def mouth(line):
    out = []
    for w, a, b in P[line]['words']:
        b = b or P[line]['len']; b = min(b, a + .12 * len(w) + .35); s = shapes(w) or ['I']; n = max(1, round((b - a) / F))
        if n < len(s): s = [v for v in s if v not in 'IL'] or s # too quick for every sound: keep the ones an eye would catch
        if n < len(s): s = [s[int(i * len(s) / n)] for i in range(n)]
        k = [a + (b - a) * i / len(s) for i in range(len(s) + 1)]; out += [(round(x, 3), round(y, 3), v) for x, y, v in zip(k, k[1:], s)]
    return out
if __name__ == '__main__':
    L = lambda i: P[i]['len']; q = lambda t: round(round(t / F) * F, 4)
    at = {'wide': dict(len=q(2.75), hits=[.75, 1.0, 1.25, 2.0, 2.25, 2.5], flash=[.17], lines=[])}
    at['door'] = dict(len=q(L('h1') + .35), hits=[.08, .33, .58] + [L('h1') * .5 + i * .25 for i in range(3)], flash=[], gone=99, lines=[['h1', .15]])
    at['marcus1'] = dict(len=q(L('m1') + .55), lines=[['m1', .25]]); at['dee1'] = dict(len=q(L('d1') + 1.15), lines=[['d1', .45]])
    g = L('h2') + .35; at['door2'] = dict(len=q(g + 2.1), hits=[.1, .35, g - .55, g - .3], flash=[g - .05], gone=q(g), lines=[['h2', .2]])
    at['marcus2'] = dict(len=q(L('m2') + 1.75), lines=[['m2', .55]]); at['dennis1'] = dict(len=q(L('n1') + 2.6), lines=[['n1', 1.8]]); at['marcus3'] = dict(len=q(L('m3') + .75), lines=[['m3', .4]])
    at['dennis2'] = dict(len=q(L('n2') + 1.0), lines=[['n2', .4]]); at['dee2'] = dict(len=q(L('d2') + .95), lines=[['d2', .4]]); at['dennis3'] = dict(len=q(L('n3') + 2.0), lines=[['n3', .85]])
    order = ['wide', 'door', 'marcus1', 'dee1', 'door2', 'marcus2', 'dennis1', 'marcus3', 'dennis2', 'dee2', 'dennis3']; t = 0
    for n in order: at[n]['start'] = round(t, 4); t += at[n]['len']
    (A / 'cut.json').write_text(json.dumps(dict(order=order, at=at, mouths={i: mouth(i) for i in P}, end=round(t, 4)), indent=1)); print('clip', round(t, 1), 's', {n: at[n]['len'] for n in order})
