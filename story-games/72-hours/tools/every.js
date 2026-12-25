'use strict';
// Walks every road there is: each answer of each question, in every combination that is worth telling apart. A road never joins another,
// so this ends, and it visits every line the game can speak. node tools/every.js prints them all, for tools/voices.py.
const STORY = require('../story'), CHARACTER = require('../story/character');

const copy = (s) => ({ ...s, f: { ...s.f }, met: {}, here: [...s.here] });
const same = (id, s) => id + JSON.stringify([s.f, s.hours, s.here, s.card?.title]);
// each({ node, s, lines, ways }) is called once for every scene in every state it can be entered in.
function walk(each) {
  const seen = new Set();
  const go = (id, from) => {
    const key = same(id, from);
    if (seen.has(key)) return;
    seen.add(key);
    const node = STORY.nodes[id];
    if (!node) throw new Error('Missing story node: ' + id);
    const s = copy(from);
    if (node.card && s.card !== node.card) ((s.card = node.card), (s.hours -= node.card.cost));
    if (node.here !== undefined) s.here = node.here.split(' ').filter(Boolean);
    s.node = id;
    if (node.fx) node.fx(s);
    each({ id, node, s, lines: STORY.lines(node, s) });
    if (node.end) return;
    if (node.choice) {
      for (const o of node.choice.options) {
        if ((o.if && !o.if(s)) || (o.no && o.no(s))) continue;
        const t = copy(s);
        if (o.fx) o.fx(t);
        go(STORY.at(o.to, t), t);
      }
    } else if (node.action)
      for (const [fx, to] of [[node.action.okFx, node.action.ok], [node.action.failFx, node.action.fail]]) {
        const t = copy(s);
        if (fx) fx(t);
        go(to, t);
      }
    else go(STORY.at(node.next, s), s);
  };
  go(STORY.start, STORY.initial());
  return seen.size;
}
function every() {
  const clips = {};
  const note = (l, node) => (clips[l.clip] ||= { who: l.who, text: l.text, say: l.say, mood: l.mood, node });
  walk(({ id, lines }) => lines.forEach((l) => note(l, id)));
  // what they say to the players afterwards
  for (const [who, c] of Object.entries(CHARACTER.cast)) for (const [text, mood] of c.says) note(STORY.say(who, text, mood), 'profile');
  return clips;
}
module.exports = { every, walk };
if (require.main === module) console.log(JSON.stringify(every()));
