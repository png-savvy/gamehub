"""Late Checkout, the whole night. python script.py writes story.json (the graph) and ../audio/script_full.json (what is said, and how).
The night itself is in night.py; why each thing happens is in docs/STORY.md. A line there: who | shot | mood | gestures | looks at | words | acting note.
'=id' in place of words reuses a line already recorded (audio/script_v1.json, the first version of the night) or one said elsewhere tonight.
A shot without words: '-' | shot name | seconds. '?cond' in front of either means it only happens then. '@name' gives a line its own name, so that
lines can be added without renaming (and refilming) the ones around them; with '@+name' the lines after it keep the numbers they had.
THE RULES, which everything tonight comes back to:
1. It is in the water, and only in the water. Within the hour the hands go cold, then they repeat themselves, and on the third day they go to work. Three days without it and it wears off.
2. They only want to help. Say yes and it costs you something you will need later; you see it go. Say no once and they go away, and then they come back and do it to one of you.
3. Two things to work out by six: how to prove what it is, or two hundred people burn; and which of the four of you is sick, or nobody gets through the roadblock."""
import json, re; from pathlib import Path
H = Path(__file__).resolve().parent.parent
VOICES = json.loads((H / 'audio' / 'script.json').read_text())['voices']; F = ' Natural film acting, not an announcer.'
VOICES.update(rosalind='A sharp, glamorous woman of seventy-one, old New York accent, dry smoky low voice, amused by everything.' + F, toby='A nervous nineteen-year-old American boy, light cracking tenor voice, talks fast, sweet and guilty.' + F, pruitt='A plump motherly Irish housekeeper in her sixties, female, sing-song soft voice, far too calm.' + F, chef='A huge Italian chef in his fifties, male, very deep booming bass voice, warm and proud with an Italian accent, a rumble of menace.' + F, vane='A wealthy hotel owner in his fifties, male, smooth upper-class English baritone, bored, cold and charming.' + F, guest='A middle-aged man speaking in a dry, hollow, very polite whispery American voice, slow and slightly wrong.' + F, bride='A young American woman, high sweet breathy voice with a frozen smile in it, sugary and dangerous.' + F, groom='A terrified young American man in his twenties, shaky mid-range voice, trying to stay quiet.' + F)
VOICES.update(kid='A seven-year-old American girl, small clear high child voice, calm, curious and matter-of-fact.' + F, mom='An American mother in her thirties, female, bright warm polished voice stretched too thin, dreamy and slightly hollow.' + F, dad='An American father in his forties, male, soft low bedtime-story voice, slow, tender, hollow, stuck.' + F, presser='A small meek old man, male, thin dry reedy voice, northern English accent, weary and literal.' + F, coast='An American coastguard radio operator in his forties, male, brisk friendly clear voice, relaxed and professional.' + F)
N = {}
def node(name, set_, text, ask=None, go=None, end=None, fx=None, at=None): N[name] = dict(set=set_, text=text.strip('\n'), ask=ask, go=go, end=end, fx=fx or {}, at=at)
exec((H / 'story' / 'night.py').read_text())
CANON = {}; VOICED = {'marcusx': 'marcus', 'vanex': 'vane', 'deex': 'dee', 'rosalindx': 'rosalind', 'halloranx': 'halloran', 'guestw': 'guest', 'visitor': 'guest', 'visitorx': 'guest', 'dennisw': 'dennis', 'momw': 'mom'}
def compile_():
    old = {}
    for f in ('old_script.json', 'script_demo.json', 'script_v1.json', 'script_v2.json'): old.update({l['id']: l for l in json.loads((H / 'audio' / f).read_text())['lines']})
    lines, nodes, said = {}, {}, {}; heard = {(l['who'], l['text']): l for l in old.values()} # a line already recorded, word for word, is used again
    for name, n in N.items():
        beats = []; k = 0
        for raw in n['text'].split('\n'):
            if not raw.strip(): continue
            cond = None; bid = None
            while m := re.match(r'([@?])(\S+) ', raw): # in either order
                raw = raw[m.end():]
                if m[1] == '?': cond = m[2]
                else: bid = m[2]
            if bid and bid[0] == '+': bid = bid[1:]; k -= 1
            p = [x.strip() for x in raw.split('|')]; when = {'if': cond} if cond else {}
            if p[0] == '-': beats.append(dict(id=f'{name}_{p[1]}', act=p[1], len=float(p[2]), **when)); continue
            who, shot, mood, gest, look, text = p[:6]; k += 1; bid = bid or f'{name}{k}'
            if text[0] == '=':
                l = old.get(text[1:]) or lines[said[text[1:]]]; v = l['id']; assert l['who'] == VOICED.get(who, who), (bid, text)
            elif (VOICED.get(who, who), text) in heard: l = heard[VOICED.get(who, who), text]; v = l['id']
            else: assert len(p) > 6, ('no acting note, and never recorded', text); v = bid + 'n3'; l = dict(id=v, who=VOICED.get(who, who), text=text, note=p[6]) # n3: the third version of the night has its own recordings
            lines[v] = l; assert bid not in said, bid; said[bid] = v; beats.append(dict(id=bid, say=v, who=who, shot=shot, mood=mood, gest=gest, look=look, text=l['text'].replace('Mister', 'Mr.'), **when))
        nodes[name] = dict(set=n['set'], beats=beats, fx=n['fx'], **({'at': list(n['at'])} if n['at'] else {}), **({'ask': dict(q=n['ask'][0], a=[dict(t=a[0], to=a[1], **({'if': a[2]} if len(a) > 2 else {})) for a in n['ask'][1]])} if n['ask'] else {}), **({'go': n['go']} if n['go'] else {}), **({'end': n['end']} if n['end'] else {}))
    return dict(start='open', nodes=nodes, ends={k: dict(t=a, s=b) for k, (a, b) in ENDS.items()}, have=[dict(**{'if': c}, kind=k, t=t) for c, k, t in HAVE], fates=[dict(id=i, name=nm, of=[dict(**({'if': c} if c else {}), ok=ok, t=t) for c, ok, t in of]) for i, nm, of in FATES]), lines
if __name__ == '__main__':
    s, l = compile_(); (H / 'story' / 'story.json').write_text(json.dumps(s, indent=1, ensure_ascii=False)); (H / 'audio' / 'script_full.json').write_text(json.dumps(dict(voices=VOICES, lines=list(l.values())), indent=1, ensure_ascii=False)); b = [x for n in s['nodes'].values() for x in n['beats']]; new = [i for i in l if i.endswith('n3')]; print(len(l), 'lines,', len(new), 'of them new,', len(b), 'shots', sum('act' in x for x in b), 'silent', len(ENDS), 'endings', sum(len(x['text'].split()) for x in l.values()), 'words')
