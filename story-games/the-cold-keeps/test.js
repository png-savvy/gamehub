'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs');
const STORY = require('./story'), { Party } = require('./engine');
const { playthrough } = require('./tools/playthrough');
const { voiceKey } = require('./story/key');
const nodes = Object.values(STORY.nodes);
const ENDS = nodes.filter((n) => n.end).map((n) => ({ id: n.id, ...n.end }));
const runs = Array.from({ length: 30000 }, (_, i) => playthrough(i + 1));

// Walks the story without the clock: `answer(node, open options)` gives an option, `act(node)` whether the action works, `look` what is noticed.
function walk({ answer, act = () => true, look = (n) => n.look.spots }) {
  const s = STORY.initial(), asked = [], spoken = [];
  for (let id = STORY.start, g = 0; g < 200; g++) {
    const n = STORY.nodes[id];
    assert.ok(n, 'missing node ' + id);
    spoken.push(...STORY.lines(n.lines, s).map((l) => ({ ...l, node: id, dead: { ...s.dead } })));
    if (n.look && !s.f['_' + id]) {
      s.f['_' + id] = 1;
      look(n).forEach((c) => (s.saw[c] = 1));
      id = n.look.then;
    } else if (n.end) return { end: n.end, id, s, asked, spoken };
    else if (n.choice) {
      const open = n.choice.options.filter((o) => !o.if || o.if(s)), o = answer(n, open, s);
      assert.ok(o, `nothing to answer at ${id}`);
      asked.push(id);
      if (o.fx) o.fx(s);
      id = STORY.at(o.to, s);
    } else if (n.action) {
      asked.push(id);
      const ok = act(n);
      (ok ? n.action.okFx : n.action.failFx)?.(s);
      id = STORY.at(ok ? n.action.ok : n.action.fail, s);
    } else id = STORY.at(n.next, s);
  }
  assert.fail('the story never ended');
}
const label = (o, s) => STORY.at(o.t, s);
// Plays a list of answers, each a piece of the option's text; whatever is not listed takes the careful answer.
const CAREFUL = ['let her go cold', 'Test it', 'Dry wool', 'stay away from it', 'Dry blankets', 'Freeze the hand', 'cold mirror', 'DO NOT LAND'];
const plan = (own, extra = {}) =>
  walk({ ...extra, answer: (n, open, s) => { for (const w of [...own, ...CAREFUL]) { const o = open.find((x) => label(x, s).includes(w)); if (o) return o; } return open[0]; } });

test('random runs reach every scene, every answer, every clue and every ending', () => {
  const seen = new Set(), picked = new Set(), saw = new Set(), ends = new Set();
  for (const r of runs) {
    assert.equal(r.party.stage, 'end');
    Object.keys(r.party.s.seen).forEach((n) => seen.add(n));
    Object.keys(r.party.s.saw).forEach((n) => saw.add(n));
    r.party.log.forEach((l) => picked.add(l.picked));
    ends.add(r.party.cur.n);
  }
  assert.deepEqual(ENDS.filter((e) => !ends.has(e.n)).map((e) => e.id), []);
  assert.deepEqual(nodes.filter((n) => !seen.has(n.id)).map((n) => n.id), []);
  assert.deepEqual(Object.keys(STORY.CLUES).filter((c) => !saw.has(c)), []);
  for (const n of nodes) for (const o of n.choice?.options || []) {
    if (typeof o.t === 'string') assert.ok(picked.has(o.t), o.t);
    assert.ok(o.after && o.note, String(o.t));
  }
});
test('27 endings, most of them bad, and more than one way to win', () => {
  assert.equal(ENDS.length, 27);
  assert.equal(new Set(ENDS.map((e) => e.title)).size, 27);
  assert.deepEqual(ENDS.map((e) => e.n).sort((a, b) => a - b), Array.from({ length: 27 }, (_, i) => i + 1));
  assert.equal(ENDS.filter((e) => e.good === 0).length, 20);
  assert.equal(ENDS.filter((e) => e.good === 2).length, 5);
  const won = runs.filter((r) => r.party.cur.good === 2).length / runs.length;
  assert.ok(won > 0 && won < 0.1, 'guessing should almost never win: ' + won);
});
test('five different plans each win', () => {
  assert.equal(plan(['boiling water', 'blast freezer', 'red handle', 'relief ship']).id, 'g_frozen');
  assert.equal(plan(['boiling water', 'brine tanks', 'Every sack', 'relief ship']).id, 'g_salt');
  assert.equal(plan(['boiling water', 'lookout hut', 'ring of it', 'relief ship']).id, 'g_ring');
  assert.equal(plan(['boiling water', 'blast freezer', 'Do not fight', 'Row her out']).id, 'g_tide');
  assert.equal(plan(['boiling water', 'lookout hut', 'Do not fight', 'relief ship']).id, 'g_ship');
  // with the power already cut, the freezer needs its generator back first
  assert.equal(plan(['main switch', 'boiling water', 'blast freezer', 'start the generator', 'relief ship']).id, 'g_frozen');
  assert.equal(plan(['main switch', 'boiling water', 'blast freezer', 'Throw the red handle', 'relief ship']).id, 'e_power');
});
test('a mistake can be survived: people are lost, and the night can still be won', () => {
  assert.equal(plan(['Light the small stove', 'boiling water', 'blast freezer', 'red handle', 'relief ship']).end.good, 2);
  assert.equal(plan(['Send ', 'boiling water', 'blast freezer', 'red handle', 'relief ship']).end.good, 2);
});
test('every decision and every action can change how it ends, with everything else kept the same', () => {
  const pref = (seed, key, n) => { let h = seed; for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return ((h ^ (h >>> 13)) >>> 0) % n; };
  const play = (i, swap) => walk({
    look: (n) => n.look.spots.filter((c) => pref(i, c, 2)),
    act: (n) => pref(i, n.id, 4) > 0 !== (swap === n.id),
    answer: (n, open) => [...open].sort((a, b) => pref(i, String(a.note), 997) - pref(i, String(b.note), 997))[swap === n.id && open.length > 1 ? 1 : 0],
  });
  const all = nodes.filter((n) => n.choice || n.action).map((n) => n.id), matters = new Set();
  for (let i = 1; i < 20000 && matters.size < all.length; i++) {
    const base = play(i);
    for (const id of base.asked) if (!matters.has(id) && play(i, id).end !== base.end) matters.add(id);
  }
  assert.deepEqual(all.filter((id) => !matters.has(id)), []);
});
test('every bad ending says what went wrong, and points at a clue that anybody could have found', () => {
  const spots = new Set(nodes.flatMap((n) => n.look?.spots || []));
  for (const e of ENDS) {
    assert.ok(e.why && e.text, e.id);
    assert.ok(e.clues.length, e.id);
    for (const c of e.clues) assert.ok(STORY.CLUES[c], `${e.id}: ${c}`);
    if (!e.good) assert.ok(e.clues.some((c) => spots.has(c)), e.id);
  }
});
test('nobody speaks after they have died, and nobody but the cast ever speaks', () => {
  for (const r of runs) for (const l of r.lines) {
    assert.ok(STORY.cast[l.who], l.who);
    assert.ok(l.text.length < 210, 'too long to read: ' + l.text);
  }
  const pref = (n) => Math.floor(Math.random() * n);
  for (let i = 0; i < 20000; i++) {
    const w = walk({ look: (n) => n.look.spots.filter(() => pref(2)), act: () => pref(3) > 0, answer: (n, open) => open[pref(open.length)] });
    for (const l of w.spoken) assert.ok(!l.dead[l.who] || l.node === 'c3_lost', `${l.node}: ${l.who} is dead`);
  }
});
test('every line has a recording, and every picture exists in every layer', () => {
  const files = new Set(fs.readdirSync(`${__dirname}/public/voice`));
  assert.deepEqual([...new Set(runs.flatMap((r) => r.lines).filter((l) => !files.has(voiceKey(l.who, l.text) + '.mp3')).map((l) => l.text))], []);
  const need = new Set([...runs.flatMap((r) => r.shots), ...nodes.flatMap((n) => [n.end?.shot, ...Object.values(n.look?.shots || {})]).filter(Boolean)]);
  const shots = JSON.parse(fs.readFileSync(`${__dirname}/public/shots/shots.json`));
  const have = new Set(fs.readdirSync(`${__dirname}/public/shots`));
  assert.deepEqual([...need].filter((s) => !shots[s] || !['c', 't', 'd', 's'].every((k) => have.has(`${s}.${k}.webp`))), []);
});

const party = (names) => {
  const now = { t: 1 }, p = new Party(() => now.t, () => 0);
  names.forEach((n) => p.join(n));
  p.start();
  const until = (stage) => {
    for (let i = 0; i < 600 && p.stage !== stage; i++) {
      if (p.stage === 'look') p.voters().forEach((v) => { for (let k = 0; k < 9; k++) p.look(v, k); p.ready(v); });
      if (p.stage === 'choose') p.voters().forEach((v) => p.vote(v, p.cur.options.length - 1));
      if (p.stage === 'action') p.voters().forEach((v) => p.act(v, 1));
      now.t = Math.max(now.t, p.deadline);
      p.tick();
    }
    assert.equal(p.stage, stage);
  };
  return { p, now, until };
};
test('what you notice is yours alone, and it is in your notebook', () => {
  const { p, until } = party(['A', 'B', 'C']);
  until('look');
  const wide = p.scene.shot;
  assert.ok(p.look(0, 1));
  assert.equal(p.scene.shot, wide, 'the TV does not show what one phone found');
  assert.equal(p.look(1, 1), false, 'nobody takes a thing that is taken while others are free');
  const clue = p.view(0).spots[1].clue;
  assert.ok(clue && p.view(0).notes.some((n) => n.clue === clue));
  for (const other of [1, 2, -1]) assert.ok(!JSON.stringify(p.view(other)).includes(clue.slice(0, 30)));
});
test('no screen is ever told who has been taken', () => {
  for (const r of runs.slice(0, 200)) assert.ok(!/"(taken|infected)":/.test(JSON.stringify(r.party.view(-1))));
  const { p } = party(['A']);
  assert.ok(!/"taken":/.test(JSON.stringify(p.view(0))));
});
test('after an ending you can go back to any chapter you reached, exactly as it was', () => {
  const { p, until } = party([]);
  until('end');
  const n = p.saves.length;
  assert.ok(n >= 2);
  assert.equal(p.retry(n), false);
  assert.equal(p.retry(-1), false);
  const was = JSON.parse(p.saves[1]);
  assert.ok(p.retry(1));
  assert.equal(p.s.ch, 1);
  assert.deepEqual(p.s.saw, was.s.saw);
  assert.deepEqual(p.s.dead, was.s.dead);
  assert.equal(p.retry(0), false, 'only from an ending');
  until('end');
});
test('majority wins, the lantern breaks ties, and nobody waits for a phone that left', () => {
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
test('bad input is refused', () => {
  const { p, until } = party(['A']);
  until('choose');
  for (const o of [-1, 9, 0.5, '0', null]) assert.equal(p.vote(0, o), false);
  assert.equal(p.vote(-1, 0), false);
  assert.equal(p.act(0, 1), false);
  assert.equal(p.look(0, 0), false);
  assert.equal(p.retry(0), false);
});
