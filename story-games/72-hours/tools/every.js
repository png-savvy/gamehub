'use strict';
// Every line the story can speak. Rare ones escape tens of thousands of random runs, so each scene is also asked for its lines in
// states close to real ones: a state some run arrived in, with a few facts changed to what they were in another run. A few of the
// combinations cannot happen; that only costs a spare recording. node tools/every.js prints them all.
const STORY = require('../story'), { Party } = require('../engine'), { playthrough } = require('./playthrough');
function every(runs = 3000, tries = 20000) {
  const clips = {}, at = {}, facts = {};
  let seed = 72;
  const rand = (n) => ((seed = (seed * 48271) % 2147483647), seed % n);
  const note = (l, node, real) => (clips[l.clip] ||= { who: l.who, text: l.text, say: l.say, mood: l.mood, node, real });
  const enter = Party.prototype.enter;
  Party.prototype.enter = function (id) {
    const before = structuredClone(this.s), list = (at[id] ||= []);
    list.length < 120 ? list.push(before) : rand(3) || (list[rand(120)] = before);
    for (const g of ['f', 'items', 'took', 'bond', 'injury']) for (const [k, v] of Object.entries(before[g] || {})) (facts[g + '.' + k] ||= new Set([undefined])).add(v);
    enter.call(this, id);
    const real = this.stage === 'scene' && this.s.node === id;
    if (real) this.cur.lines.forEach((l) => note(l, id, 1));
  };
  for (let i = 1; i <= runs; i++) playthrough(i);
  Party.prototype.enter = enter;
  for (const [id, list] of Object.entries(at)) {
    const node = STORY.nodes[id], read = new Set(); // the facts this scene looks at: only those are worth changing
    const watch = (g, o) => new Proxy(o, { get: (t, k) => (typeof k === 'string' && facts[g + '.' + k] && read.add(g + '.' + k), t[k]) });
    if (!(node.lines || []).some((l) => typeof l === 'function' || typeof l[0] === 'function')) continue;
    for (let i = 0; i < tries; i++) {
      const s = structuredClone(list[rand(list.length)]), keys = [...read];
      s.node = id;
      for (let k = keys.length && rand(6); k > 0; k--) {
        const [g, name] = keys[rand(keys.length)].split('.'), values = [...facts[g + '.' + name]];
        (s[g] ||= {})[name] = values[rand(values.length)] ?? (g === 'bond' || g === 'injury' ? 0 : undefined);
      }
      if (!rand(3)) s.hours = rand(60) - 6;
      for (const g of ['f', 'items', 'took', 'bond', 'injury']) s[g] = watch(g, s[g] || {});
      try {
        node.fx?.(s);
        for (const l of STORY.lines(node, s)) if (STORY.cast[l.who]) note(l, id);
      } catch {} // a state no story can reach
    }
  }
  // what they say to the players afterwards
  for (const [who, c] of Object.entries(require('../story/character').cast)) for (const [text, mood] of c.says) note(STORY.say(who, text, mood), 'profile');
  return clips;
}
module.exports = { every };
if (require.main === module) console.log(JSON.stringify(every()));
