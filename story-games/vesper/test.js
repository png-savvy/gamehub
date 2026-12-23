'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs');
const STORY = require('./story'), { Party } = require('./engine');
const { playthrough } = require('./tools/playthrough');
const runs = Array.from({ length: 12000 }, (_, i) => playthrough(i + 1));

test('random runs reach every node, every choice and every clue, and always end', () => {
  const seen = new Set(), picked = new Set(), saw = new Set();
  for (const r of runs) {
    assert.equal(r.party.stage, 'end');
    Object.keys(r.party.s.seen).forEach((n) => seen.add(n));
    Object.keys(r.party.s.saw).forEach((n) => saw.add(n));
    r.party.log.forEach((l) => picked.add(l.picked));
  }
  assert.deepEqual(Object.keys(STORY.nodes).filter((n) => !seen.has(n)), []);
  for (const n of Object.values(STORY.nodes)) {
    for (const o of n.choice?.options || []) if (typeof o.t === 'string') assert.ok(picked.has(o.t), o.t), assert.ok(o.after && o.note, o.t);
    for (const sp of n.look?.spots || []) assert.ok(saw.has(sp.id), sp.id);
  }
});
test('there are 36 endings with their own names, and all of them can be reached', () => {
  const ends = Object.values(STORY.nodes).filter((n) => n.end).map((n) => n.end);
  assert.equal(ends.length, 36);
  assert.equal(new Set(ends.map((e) => e.title)).size, 36);
  assert.deepEqual(ends.map((e) => e.n).sort((a, b) => a - b), Array.from({ length: 36 }, (_, i) => i + 1));
  assert.equal(new Set(runs.map((r) => r.party.cur.n)).size, 36);
});
test('every decision and every action can change how it ends, with everything else kept the same', () => {
  const S = STORY;
  // plays by fixed preferences; `swap` answers one question differently
  const play = (seed, swap) => {
    const s = S.initial(); let id = S.start; const asked = [];
    const pref = (key, n) => { let h = seed; for (const c of key) h = (Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0); return ((h ^ (h >>> 13)) >>> 0) % n; };
    for (let g = 0; g < 200; g++) {
      const n = S.nodes[id]; let look = n.look;
      if (look && !s.f['_' + id]) { s.f['_' + id] = 1; look.spots.forEach((x) => pref(x.id, 2) && (s.saw[x.id] = 1)); id = look.then; continue; }
      if (n.end) return { end: n.end.n, asked };
      if (n.choice) {
        const open = n.choice.options.filter((o) => (!o.if || o.if(s)) && !(o.no && o.no(s)));
        asked.push(id);
        const o = open.sort((a, b) => pref(String(a.after), 997) - pref(String(b.after), 997))[swap === id ? 1 : 0];
        o.fx(s); id = S.at(o.to, s);
      } else if (n.action) { asked.push(id); const ok = !!pref(id, 2) !== (swap === id); (ok ? n.action.okFx : n.action.failFx)(s); id = ok ? n.action.ok : n.action.fail; }
      else id = S.at(n.next, s);
    }
  };
  const all = Object.values(S.nodes).filter((n) => n.choice || n.action).map((n) => n.id), matters = new Set();
  for (let i = 1; i < 6000; i++) { const base = play(i); for (const id of base.asked) if (!matters.has(id) && play(i, id).end !== base.end) matters.add(id); }
  assert.deepEqual(all.filter((id) => !matters.has(id)), []);
});
test('every line is spoken by someone in the cast, and by nobody who is off stage unless it is staged that way', () => {
  for (const r of runs) for (const l of r.lines) {
    assert.ok(STORY.cast[l.who], l.who);
    assert.ok(l.text.length < 210, 'too long to read: ' + l.text);
    const m = /^(cu|med|two):(.+)$/.exec(l.cam);
    if (m) for (const who of m[2].split(',')) assert.ok(l.on[who], `${l.node}: camera on ${who}, who is not on stage`);
  }
});
test('the trunk vote decides whether the trunk is there to hide in', () => {
  for (const r of runs) if (r.party.s.f.trunkFar) assert.notEqual(r.party.s.f.hid, 'trunk');
});
test('every spoken line has a recording', () => {
  const missing = new Set(runs.flatMap((r) => r.lines).filter((l) => !fs.existsSync(`${__dirname}/public/voice/${l.clip}.mp3`)).map((l) => l.text));
  assert.deepEqual([...missing], []);
});
const party = (names) => {
  const now = { t: 1 };
  const p = new Party(() => now.t, () => 0);
  names.forEach((n) => p.join(n));
  p.start();
  const until = (stage) => { for (let i = 0; i < 400 && p.stage !== stage; i++) { p.stage === 'action' && p.voters().forEach((v) => p.act(v, 1)); now.t = Math.max(now.t, p.deadline); p.tick(); } assert.equal(p.stage, stage); };
  return { p, now, until };
};
test('clues are private to whoever looked', () => {
  const { p, until } = party(['A', 'B', 'C']);
  until('look');
  assert.ok(p.look(0, 1));
  assert.equal(p.look(1, 1), false, 'nobody can take a spot that is taken while others are free');
  assert.ok(p.view(0).spots[1].clue);
  assert.ok(!JSON.stringify(p.view(1)).includes(p.view(0).spots[1].clue));
  assert.ok(!JSON.stringify(p.view(-1)).includes(p.view(0).spots[1].clue));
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
});
