'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs');
const STORY = require('./story'), { Party } = require('./engine');
const { playthrough } = require('./tools/playthrough'), { every, walk } = require('./tools/every');
const runs = Array.from({ length: 5000 }, (_, i) => playthrough(i + 1));
// Every scene in every state it can be entered in: { id, node, s, lines }. This is the whole game, not a sample of it.
const scenes = [];
walk((x) => scenes.push(x));
const spoken = every();
const ends = Object.values(STORY.nodes).filter((n) => n.end);

// The only two places where answers meet again: the first answer decides how the opening goes, not where it leads, and one last test ends the same way.
const MEET = new Set(['root.santa', 'a2a2.end']);

test('twenty-four endings have twenty-four roads: every part of the story has one way in, and no road ever joins another', () => {
  const from = {}, into = {}; // part > the parts that lead to it; node > the nodes that lead to it
  for (const n of Object.values(STORY.nodes))
    for (const id of STORY.leads(n)) {
      const to = STORY.nodes[id];
      assert.ok(to, `${n.id} leads to ${id}, which does not exist`);
      (into[id] ||= new Set()).add(n.id);
      if (to.part === n.part) continue;
      assert.equal(STORY.parts[to.part][0], id, `${n.id} walks into the middle of ${to.part}`);
      (from[to.part] ||= new Set()).add(n.part);
    }
  for (const part of Object.keys(STORY.parts)) assert.equal(from[part]?.size || 0, part === STORY.nodes[STORY.start].part ? 0 : 1, `${part} can be reached from ${[...(from[part] || [])]}`);
  for (const [id, ways] of Object.entries(into)) assert.ok(ways.size === 1 || MEET.has(id), `${id} can be reached from ${[...ways]}`);
  assert.equal(new Set(ends.map((n) => n.part)).size, 24);
});
test('every scene, answer and ending can be reached, and every random run ends', () => {
  const seen = new Set(scenes.map((x) => x.id));
  assert.deepEqual(Object.keys(STORY.nodes).filter((n) => !seen.has(n)), []);
  const open = new Set();
  for (const { id, node, s } of scenes) node.choice?.options.forEach((o, i) => (!o.if || o.if(s)) && !o.no?.(s) && open.add(id + i));
  for (const n of Object.values(STORY.nodes)) n.choice?.options.forEach((o, i) => (assert.ok(open.has(n.id + i), `${n.id}: nobody can ever pick "${o.t}"`), assert.ok(o.after && o.note, String(o.t))));
  for (const r of runs) assert.equal(r.party.stage, 'end');
  assert.equal(new Set(runs.map((r) => r.party.cur.ending.n)).size, 24);
});
test('no vote is there for show: another answer is another scene, or changes the scene it leads to', () => {
  for (const n of Object.values(STORY.nodes)) {
    const what = n.choice?.options.map((o) => {
      const s = STORY.initial(); o.fx?.(s);
      const to = STORY.nodes[o.to];
      return JSON.stringify([o.to, STORY.lines(to, s).lines.map((l) => l.text), to.end && [STORY.at(to.end.text, s), STORY.fates(to, s)]]);
    }) || [];
    assert.equal(new Set(what).size, what.length, n.id);
  }
});
test('there are twenty-four endings, each with its own title, words and a fate for everybody', () => {
  assert.deepEqual(ends.map((n) => n.end.n).sort((a, b) => a - b), Array.from({ length: 24 }, (_, i) => i + 1));
  assert.equal(new Set(ends.map((n) => n.end.title)).size, 24);
  for (const { node, s } of scenes) {
    if (!node.end) continue;
    const text = STORY.at(node.end.text, s);
    assert.ok(node.end.title && text.length > 60 && text.length < 325 && !/undefined/.test(text), node.end.title); // more than that needs scrolling
    for (const [who, fate] of STORY.fates(node, s).map((f) => [f.name, f.text])) assert.ok(fate && fate.length < 80, `${node.end.title}: ${who} ${fate}`);
  }
  for (const { party } of runs) {
    const e = party.view(-1);
    assert.equal(e.total, 24);
    assert.ok(e.fates.length >= 2 && e.fates.length <= 6, e.ending.title);
    assert.ok(e.log.length > 3 && e.log.every((l) => l.title && typeof l.after === 'string' && l.after), 'an answer without a consequence');
  }
});
test('whoever speaks is in the scene, and a camera on somebody finds them', () => {
  for (const { id, lines } of scenes)
    for (const l of lines) {
      if (l.beat) continue;
      assert.ok(STORY.cast[l.who], l.who);
      assert.ok(l.text.length < 210, 'too long to read: ' + l.text);
      if (!l.radio) assert.ok(l.pic.on[l.who], `${id}: ${l.who} says "${l.text}" and is not in the picture`);
      const m = /^(cu|med|two):(.+)$/.exec(l.pic.cam);
      if (m) for (const who of m[2].split(',')) assert.ok(l.pic.on[who], `${id}: camera on ${who}, who is not on stage`);
    }
});
test('every line says how it is acted, and its pauses stay out of the subtitles', () => {
  for (const l of new Set(scenes.flatMap((x) => x.lines))) if (!l.beat) assert.ok(STORY.MOODS.has(l.mood) && !l.text.includes('|') && !/  /.test(l.text), l.text);
});
test('every spoken line has a recording', () => {
  assert.deepEqual(Object.entries(spoken).filter(([clip]) => !fs.existsSync(`${__dirname}/public/voice/${clip}.mp3`)).map(([, l]) => l.text), []);
});
test('every sound the game asks for has been rendered', () => {
  const src = fs.readFileSync(`${__dirname}/public/sound.js`, 'utf8'), app = fs.readFileSync(`${__dirname}/public/app.js`, 'utf8');
  const need = new Set(scenes.flatMap((x) => x.lines).map((l) => l.fx).filter(Boolean));
  for (const n of ['choose', 'punch', 'vote1', 'vote4', 'action', 'ok', 'fail', 'title', 'title_after', 'radio', 'radio_off', 'bed_radio']) need.add(n);
  const places = src.slice(src.indexOf('const PLACES'), src.indexOf('const GROUPS'));
  for (const [, n] of places.matchAll(/room: '(\w+)'/g)) need.add('room_' + n);
  for (const [, n] of places.matchAll(/\['(\w+)', [\d.]+\]/g)) need.add('bed_' + n);
  for (const [, n, k] of places.matchAll(/\['(\w+)', (\d), [\d.]+, [\d.]+, [\d.]+\]/g)) for (let i = 1; i <= k; i++) need.add(n + i);
  for (const [, parts] of src.matchAll(/(?:deck|night|bells): \[([^\]]+)\]/g)) for (const [, n] of parts.matchAll(/'(\w+)'/g)) need.add('score_' + n);
  assert.ok(need.size > 90);
  assert.deepEqual([...need].filter((n) => !fs.existsSync(`${__dirname}/public/audio/${n}.mp3`)), []);
  const combined = new Set([...app.slice(app.indexOf('const PLACE ')).split('\n')[0].matchAll(/'([^']+)'/g)].map((m) => m[1]));
  for (const { id, lines } of scenes)
    for (const { pic } of lines) { const full = `${pic.set}+${pic.env[0]}`, n = combined.has(full) ? full : pic.set; assert.ok(places.includes(`\n  ${n}: `) || places.includes(`\n  '${n}': `), `${id} ${n}`); }
  assert.ok(app.includes('audio/credits.txt') && /Museum of Slovenia/.test(fs.readFileSync(`${__dirname}/public/audio/credits.txt`, 'utf8')));
});
const party = (names) => {
  const now = { t: 1 };
  const p = new Party(() => now.t, () => 0);
  names.forEach((n) => p.join(n));
  p.start();
  const until = (stage) => { for (let i = 0; i < 1500 && p.stage !== stage; i++) { p.stage === 'action' && p.voters().forEach((v) => p.act(v, 1)); now.t = Math.max(now.t, p.deadline); p.tick(); } assert.equal(p.stage, stage); };
  return { p, now, until };
};
test('majority wins, the bell breaks ties, and nobody waits for a phone that left', () => {
  const { p, until, now } = party(['A', 'B', 'C']);
  until('choose');
  p.vote(0, 0); p.vote(1, 1);
  p.people[2].online = false; p.presence();
  now.t = p.deadline; p.tick();
  assert.equal(p.stage, 'result');
  assert.equal(p.cur.picked, 0);
  assert.equal(p.cur.byLantern, 0);
  until('choose');
  p.people[2].online = true;
  p.vote(0, 0); p.vote(1, 1); p.vote(2, 1);
  now.t = p.deadline; p.tick();
  assert.equal(p.cur.picked, 1);
});
test('a game can be played again after an ending', () => {
  const { p, until } = party(['A', 'B']);
  until('end');
  assert.equal(p.view(0).ending.title, p.view(-1).ending.title);
  p.start();
  until('choose');
});
test('bad input is refused', () => {
  const { p, until } = party(['A']);
  until('choose');
  for (const o of [-1, 9, 0.5, '0', null]) assert.equal(p.vote(0, o), false);
  assert.equal(p.vote(-1, 0), false);
  assert.equal(p.act(0, 1), false);
});
