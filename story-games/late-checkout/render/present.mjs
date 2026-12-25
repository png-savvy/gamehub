// Who is certain to be standing there, whichever way the night has gone: only they may be seen behind somebody else's line.
// node render/present.mjs  (after story/script.py) writes render/present.json: a line, or ask_<place>, and the people.
import fs from 'node:fs'; import { fresh, enter, answers, onward } from '../story/engine.js';
const story = JSON.parse(fs.readFileSync(new URL('../story/story.json', import.meta.url))), out = {}, memo = new Set(), WHO = ['dee', 'marcus', 'toby', 'rosalind', 'kid', 'halloran', 'dennis'];
const VAN = new Set(Object.entries(story.nodes).filter(([, n]) => n.set === 'van' || n.set === 'home').map(([k]) => k));
const here = (s, van) => WHO.filter((w) => w === 'dee' || (w === 'toby' ? s.toby && !s.tied : w === 'rosalind' ? s.ros < (van ? 1 : 2) : w === 'halloran' ? s.hal : w === 'kid' ? s.kid : s[w]));
const note = (k, a) => { out[k] = out[k] ? out[k].filter((w) => a.includes(w)) : a; };
const walk = (name, s) => { const k = name + JSON.stringify(s); if (memo.has(k)) return; memo.add(k); const e = enter(story, name, s), v = VAN.has(name), after = here(e.state, v), a = here(s, v).filter((w) => after.includes(w)); for (const b of e.beats) note(b.id, a); if (e.node.end) return; if (e.node.ask) { note('ask_' + name, a); for (const x of answers(e.node, e.state)) walk(x.to, e.state); } else walk(onward(e.node, e.state), e.state); };
walk(story.start, fresh()); fs.writeFileSync(new URL('./present.json', import.meta.url), JSON.stringify(out)); console.log(Object.keys(out).length, 'shots');
