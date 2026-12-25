'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs');
const STORY = require('./story'), { Party } = require('./engine');
const { playthrough } = require('./tools/playthrough');
const runs = Array.from({ length: 12000 }, (_, i) => playthrough(i + 1));

test('random runs reach every node and every choice, and always end', () => {
  const seen = new Set(), picked = new Set();
  for (const r of runs) {
    assert.equal(r.party.stage, 'end');
    Object.keys(r.party.s.seen).forEach((n) => seen.add(n));
    r.party.log.forEach((l) => picked.add(l.picked));
  }
  assert.deepEqual(Object.keys(STORY.nodes).filter((n) => !seen.has(n)), []);
  for (const n of Object.values(STORY.nodes)) {
    for (const o of n.choice?.options || []) if (typeof o.t === 'string') assert.ok(picked.has(o.t), o.t), assert.ok(o.after && o.note, o.t);
  }
});
test('every ending has its own name, a line for its poster, and shots of its own to go out on', () => {
  const ends = Object.values(STORY.nodes).filter((n) => n.end);
  assert.equal(ends.length, 32);
  assert.equal(new Set(ends.map((e) => e.end.title)).size, ends.length);
  assert.deepEqual(ends.map((e) => e.end.n).sort((a, b) => a - b), ends.map((_, i) => i + 1));
  assert.equal(new Set(runs.map((r) => r.party.cur.n)).size, ends.length);
  for (const e of ends) {
    assert.ok(e.end.tag.length > 15 && e.end.tag.length < 80, e.id);
    assert.ok(e.reel.length && e.reel.reduce((n, s) => n + s.ms, 0) >= 5000, `${e.id} stops too suddenly`);
  }
});
test('two nights are never much alike', () => {
  const full = runs.filter((r) => r.party.s.n >= 4), share = [];
  for (let i = 0; i + 1 < full.length; i += 2) {
    const [a, b] = [full[i], full[i + 1]].map((r) => new Set(r.lines.map((l) => l.text)));
    share.push([...a].filter((l) => b.has(l)).length / Math.min(a.size, b.size));
  }
  assert.ok(share.sort((a, b) => a - b)[share.length >> 1] < 0.55);
  assert.ok(new Set(runs.map((r) => Object.keys(r.party.s.seen).join())).size > 4000);
});
test('there are always at least two answers that can be given', () => {
  const real = Party.prototype.openChoice;
  Party.prototype.openChoice = function (n) { real.call(this, n); assert.ok(this.cur.no.filter((x) => !x).length > 1, n.id); assert.ok(this.cur.options.length < 6, n.id); };
  try { for (let i = 1; i < 6000; i++) playthrough(i); } finally { Party.prototype.openChoice = real; }
});
test('every line is spoken by someone in the cast, short enough to follow, and the camera is on somebody who is there', () => {
  for (const r of runs) for (const l of r.lines) {
    assert.ok(STORY.cast[l.who], l.who);
    assert.ok(l.text.length < 150, 'too long to follow: ' + l.text);
    const m = /^(cu|med|two):(.+)$/.exec(l.cam);
    if (m) for (const who of m[2].split(',')) assert.ok(l.on[who], `${l.node}: camera on ${who}, who is not on stage`);
    if (!l.on[l.who]) assert.equal(l.node, 'm_dahl2', `${l.node}: ${l.who} speaks, and is not there`);
  }
});
test('every action and every wordless shot is acted out on the stage', () => {
  const src = fs.readFileSync(`${__dirname}/public/stage/moves.js`, 'utf8');
  for (const n of Object.values(STORY.nodes)) for (const a of [n.action, n.beat, ...(n.reel || [])]) if (a?.play) assert.match(src, new RegExp(`^  ${a.play}: `, 'm'), n.id);
});
test('a choice sticks: whoever is gone stays gone', () => {
  // what is true of somebody when a scene starts, against who is standing in it
  for (const r of runs) {
    const gone = {};
    for (const l of r.lines) {
      const f = l.f;
      if (['left', 'fell'].includes(f.emil)) gone.EMIL = 1;
      if (['asleep', 'trunk', 'tied'].includes(f.dahl) && !/^(c_asleep|m_dahl|p_mutiny)/.test(l.node)) gone.DAHL = 1;
      if (['locked', 'drunk', 'cut', 'tied'].includes(f.janek) && !/^(n_|p_mutiny)/.test(l.node)) gone.JANEK = 1;
      for (const who of Object.keys(gone)) if (l.on[who]) assert.ok(who === 'EMIL' && /^(a_|r_)/.test(l.node), `${l.node}: ${who} should be gone (${f.emil}, ${f.dahl}, ${f.janek})`);
    }
  }
});
test('nobody plays with Pia while Dahl has her', () => {
  for (const r of runs) for (const l of r.lines) if (l.f.taken && l.on.PIA) assert.ok(!['hub', 'z_open', 't_button', 'r_snow'].includes(l.node) && !l.node.startsWith('q_'), l.node);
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
