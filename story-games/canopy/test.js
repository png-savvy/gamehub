'use strict';
const test = require('node:test');
const assert = require('node:assert');
const story = require('./story');
const { shots } = require('./story/shots');
const { Party } = require('./engine');
const { playthrough } = require('./tools/playthrough');

const RUNS = 2500;
const runs = [];
for (let i = 1; i <= RUNS; i++) runs.push(playthrough(i));

test('every chapter, cast member and ending is defined', () => {
  assert.equal(story.endings.length, 30);
  assert.equal(new Set(story.endings.map((e) => e.id)).size, 30);
  for (const e of story.endings) assert.ok(e.epilogue.length >= 2 && e.title, e.id);
  for (const n of Object.values(story.nodes)) assert.ok(story.chapters[n.ch], n.id);
});

test('random runs reach every node and all 30 endings', () => {
  const nodes = new Set(),
    endings = new Set();
  for (const r of runs) {
    r.seen.forEach((x) => nodes.add(x));
    endings.add(r.ending);
  }
  assert.deepEqual(Object.keys(story.nodes).filter((id) => !nodes.has(id)), []);
  assert.deepEqual(story.endings.map((e) => e.id).filter((id) => !endings.has(id)), []);
});

test('every decision is named in the ending', () => {
  for (const n of Object.values(story.nodes))
    for (const o of n.choice?.options || []) assert.ok(o.after, `${n.id}: "${typeof o.t === 'string' ? o.t : '?'}" has no after line`);
  for (const r of runs.slice(0, 300)) {
    const p = r.party;
    assert.equal(p.cur.because.length, p.log.length);
    for (const b of p.cur.because) assert.ok(typeof b === 'string' && b.length > 4, JSON.stringify(b));
  }
});

test('every line has a known speaker, text and an existing shot', () => {
  for (const r of runs.slice(0, 800))
    for (const l of r.lines) {
      assert.ok(story.cast[l.who], 'speaker ' + l.who);
      assert.ok(l.text && l.text.length < 400);
      if (l.shot) assert.ok(shots[l.shot], 'shot ' + l.shot);
    }
  for (const e of story.endings) assert.ok(shots['end_' + e.id], 'end shot ' + e.id);
});

test('a run lasts roughly half an hour', () => {
  const mins = runs.map((r) => r.minutes).sort((a, b) => a - b);
  assert.ok(mins[0] > 18, 'shortest ' + mins[0]);
  assert.ok(mins[mins.length - 1] < 40, 'longest ' + mins[mins.length - 1]);
});

function toChoice(p, now) {
  for (let g = 0; g < 500 && p.stage !== 'choose'; g++) {
    if (p.stage === 'action') p.act(-1, 1);
    now.t = Math.max(now.t, p.deadline);
    p.tick();
  }
  assert.equal(p.stage, 'choose');
}

test('solo play: the TV votes; with phones it cannot', () => {
  const now = { t: 0 };
  const p = new Party(() => now.t, () => 0.5);
  p.start();
  toChoice(p, now);
  assert.ok(p.vote(-1, 0));
  const q = new Party(() => now.t, () => 0.5);
  q.join('Ana');
  q.start();
  toChoice(q, now);
  assert.equal(q.vote(-1, 0), false);
  assert.ok(q.vote(0, 1));
  assert.equal(q.vote(0, 99), false);
});

test('the captain breaks ties and the role rotates by chapter', () => {
  const now = { t: 0 };
  const p = new Party(() => now.t, () => 0.99);
  p.join('A');
  p.join('B');
  p.start();
  toChoice(p, now);
  const cap = p.cur.captain;
  assert.equal(cap, p.s.ch % 2);
  p.vote(cap, 0);
  p.vote(1 - cap, 1);
  now.t = p.deadline;
  p.tick();
  assert.equal(p.stage, 'result');
  assert.equal(p.cur.picked, 0);
  assert.ok(p.cur.tie);
});

test('a majority beats the captain', () => {
  const now = { t: 0 };
  const p = new Party(() => now.t, () => 0.5);
  ['A', 'B', 'C'].forEach((n) => p.join(n));
  p.start();
  toChoice(p, now);
  const cap = p.cur.captain;
  p.vote(cap, 0);
  for (const s of [0, 1, 2]) if (s !== cap) p.vote(s, 1);
  now.t = p.deadline;
  p.tick();
  assert.equal(p.cur.picked, 1);
});

test('action moments score by the average and reject bad input', () => {
  const now = { t: 0 };
  const p = new Party(() => now.t, () => 0.5);
  p.start();
  for (let g = 0; g < 500 && p.stage !== 'action'; g++) {
    if (p.stage === 'choose') p.vote(-1, 0);
    now.t = Math.max(now.t, p.deadline);
    p.tick();
  }
  assert.equal(p.stage, 'action');
  assert.equal(p.act(-1, 2), false);
  assert.equal(p.act(-1, 'x'), false);
  assert.equal(p.act(3, 1), false);
  assert.ok(p.act(-1, 1));
  assert.equal(p.act(-1, 0), false);
});

test('every view serializes for the TV and for a phone', () => {
  const now = { t: 0 };
  const p = new Party(() => now.t, Math.random);
  p.join('A');
  p.start();
  for (let g = 0; g < 4000 && p.stage !== 'ending'; g++) {
    JSON.stringify(p.view(-1));
    JSON.stringify(p.view(0));
    if (p.stage === 'choose') p.vote(0, 0);
    if (p.stage === 'action') p.act(0, 0.7);
    now.t = Math.max(now.t + 50, p.deadline);
    p.tick();
  }
  assert.equal(p.stage, 'ending');
  const v = p.view(0);
  assert.ok(JSON.stringify(v).includes(p.cur.title));
});

test('every spoken line has its own directed shot and acting direction', () => {
  const DIRECTION = require('./direction');
  const { voiceKey } = require('./story/key');
  const missing = new Set();
  for (const r of runs.slice(0, 1500)) for (const l of r.lines) if (!DIRECTION.forKey(voiceKey(l))) missing.add(`${l.who}: ${l.text}`);
  for (const e of story.endings) for (const text of e.epilogue) if (!DIRECTION.forKey(voiceKey({ who: e.who, text, radio: e.who === 'LUZ', thought: false }))) missing.add(`${e.who}: ${text}`);
  assert.deepEqual([...missing], []);
  for (const r of runs.slice(0, 300)) for (const l of r.lines) assert.ok(shots[l.shot]?.dir, 'not a directed shot: ' + l.shot);
});

test('direction files pass their checks', () => {
  const r = require('node:child_process').spawnSync(process.execPath, [require('node:path').join(__dirname, 'tools', 'direction-check.js')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout);
});
