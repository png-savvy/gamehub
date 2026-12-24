'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs');
const STORY = require('./story'), { Party } = require('./engine');
const { playthrough } = require('./tools/playthrough'), { every } = require('./tools/every');
const runs = Array.from({ length: 5000 }, (_, i) => playthrough(i + 1));
const spoken = every(1500, 8000); // every line, the rare ones too

test('random runs reach every node, every choice, and always end', () => {
  const seen = new Set(), picked = new Set();
  for (const r of runs) {
    assert.equal(r.party.stage, 'end');
    Object.keys(r.party.s.seen).forEach((n) => seen.add(n));
    r.party.log.forEach((l) => picked.add(l.picked));
  }
  // the rarest endings need one run in a thousand, so a scene also counts if the wider search for lines found somebody speaking in it
  Object.values(spoken).forEach((l) => l.real && seen.add(l.node));
  assert.deepEqual(Object.keys(STORY.nodes).filter((n) => !seen.has(n)), []);
  for (const n of Object.values(STORY.nodes)) {
    for (const o of n.choice?.options || []) assert.ok(typeof o.t === 'function' || picked.has(o.t), o.t), assert.ok(o.after && o.note, String(o.t));
  }
});
test('there are thirty endings, each with its own title, words and a fate for everybody', () => {
  const ends = Object.values(STORY.nodes).filter((n) => n.end);
  assert.deepEqual(ends.map((n) => n.end.n).sort((a, b) => a - b), Array.from({ length: 30 }, (_, i) => i + 1));
  assert.equal(new Set(ends.map((n) => n.end.title)).size, 30);
  for (const { party } of runs) {
    const e = party.view(-1);
    assert.equal(e.total, 30);
    assert.ok(e.ending.title && e.ending.kicker && e.ending.text.length > 60 && !/undefined/.test(e.ending.text), e.ending.title);
    assert.deepEqual(e.fates.map((f) => f.name), ['Rosa', 'Teo', 'Sam', 'Grant', 'Vargas']);
    assert.ok(e.log.length > 12 && e.log.every((l) => typeof l.after === 'string' && l.after), 'an answer without a consequence');
  }
});
test('the dead stay dead, and the people who left are not in the picture', () => {
  for (const r of runs) {
    const s = r.party.s;
    for (const l of r.lines) {
      if (/_dies$/.test(l.node)) continue; // wounds are settled on arrival, and played out here
      assert.ok(!l.gone.includes(l.who) || l.radio, `${l.node}: ${l.who} speaks, and is gone: ${l.text}`);
      if (!l.cam.startsWith('detail')) for (const who of Object.keys(l.on)) assert.ok(!l.gone.includes(who), `${l.node} ${l.cam}: ${who} is on stage, and is gone`);
    }
    assert.ok(s.ch === 5);
  }
});
test('every line is spoken by someone in the cast, and by nobody who is off stage unless it is staged that way', () => {
  for (const r of runs) for (const l of r.lines) {
    assert.ok(STORY.cast[l.who], l.who);
    assert.ok(l.text.length < 210, 'too long to read: ' + l.text);
    const m = /^(cu|med|two):(.+)$/.exec(l.cam);
    if (m) for (const who of m[2].split(',')) assert.ok(l.on[who], `${l.node}: camera on ${who}, who is not on stage`);
  }
});
// Pictures that show what the speaker is looking at (a falling plane, an empty hammock, the other boat), so the speaker is not in them.
const LOOKING = new Set(['c1_takeoff', 'c1_mine', 'c1_crash', 'c2_wake', 'c4_midnight', 'c5_drift', 'c5_rapids', 'c5_landing', 'c5_slip', 'c5_chase', 'c5_grant_goes', 'c5_ram_ok', 'c5_ram_fail', 'c6_flee', 'c6_box']);
test('whoever speaks is in the picture, unless it shows what they are looking at', () => {
  for (const r of runs) for (const l of r.lines) if (!l.radio && !LOOKING.has(l.node)) assert.ok(l.on[l.who], `${l.node}: ${l.who} says "${l.text}" and is not in the picture`);
});
test('what you grab and who you save decide what you can do', () => {
  for (const { party: p } of runs) {
    const { f, took, hours } = p.s;
    if (f.stretcher) assert.ok(took.machete);
    assert.equal(Object.keys(took).length, 2);
    if (took.case) assert.ok(!f.caseFell && f.sawLedger);
    assert.ok(hours > -20 && hours <= 30, String(hours));
  }
});
test('every line says how it is acted, and its pauses stay out of the subtitles', () => {
  const moods = new Set(['calm', 'warm', 'sly', 'stern', 'sad', 'worry', 'angry', 'afraid', 'shock', 'tired']);
  for (const l of new Set(runs.flatMap((r) => r.lines))) assert.ok(moods.has(l.mood) && !l.text.includes('|') && !/  /.test(l.text), l.text);
});
test('the clock never shows more than the 72 hours the vaccine has', () => {
  for (const r of runs) for (const l of r.lines) assert.ok(l.hours <= 72, l.text);
});
test('every shot is staged', () => {
  for (const [id, [pic]] of Object.entries(STORY.stage.SHOTS)) assert.ok(STORY.stage.PICTURES[pic], id);
});
test('every spoken line has a recording', () => {
  const all = [...Object.entries(spoken), ...runs.flatMap((r) => r.lines).map((l) => [l.clip, l])];
  const missing = new Set(all.filter(([clip]) => !fs.existsSync(`${__dirname}/public/voice/${clip}.mp3`)).map(([, l]) => l.text));
  assert.deepEqual([...missing], []);
});
test('every sound the game asks for has been rendered', () => {
  const src = fs.readFileSync(`${__dirname}/public/sound.js`, 'utf8'), app = fs.readFileSync(`${__dirname}/public/app.js`, 'utf8');
  const need = new Set(runs.flatMap((r) => r.lines).map((l) => l.fx).filter(Boolean));
  for (const c of ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'endings']) for (const m of fs.readFileSync(`${__dirname}/story/${c}.js`, 'utf8').matchAll(/, '\w+', '(\w+)', '(?:calm|warm|sly|stern|sad|worry|angry|afraid|shock|tired)'\]/g)) need.add(m[1]);
  for (const n of ['choose', 'punch', 'vote1', 'vote4', 'action', 'dive', 'ok', 'fail', 'crash_soft', 'crash_hard', 'title', 'title_after', 'radio_off', 'bed_radio']) need.add(n);
  const places = src.slice(src.indexOf('const PLACES'), src.indexOf('const GROUPS'));
  for (const [, n] of places.matchAll(/room: '(\w+)'/g)) need.add('room_' + n);
  for (const [, n] of places.matchAll(/\['(\w+)', [\d.]+\]/g)) need.add('bed_' + n);
  for (const [, n, k] of places.matchAll(/\['(\w+)', (\d), [\d.]+, [\d.]+, [\d.]+\]/g)) for (let i = 1; i <= k; i++) need.add(n + i);
  for (const [, parts] of src.matchAll(/(?:story|dread): \[([^\]]+)\]/g)) for (const [, n] of parts.matchAll(/'(\w+)'/g)) need.add('score_' + n);
  assert.ok(need.size > 70);
  assert.deepEqual([...need].filter((n) => !fs.existsSync(`${__dirname}/public/audio/${n}.mp3`)), []);
  for (const n of Object.values(STORY.nodes)) for (const amb of typeof n.amb === 'function' ? [n.amb({ f: {} }), n.amb({ f: { fire: 1 } })] : [n.amb]) assert.ok(places.includes(`\n  ${amb}: `), `${n.id} ${amb}`);
  assert.ok(app.includes('audio/credits.txt') && /Alex Munro[^]*RHumphries[^]*ElemePodcast[^]*Museum of Slovenia/.test(fs.readFileSync(`${__dirname}/public/audio/credits.txt`, 'utf8')));
});
const party = (names) => {
  const now = { t: 1 };
  const p = new Party(() => now.t, () => 0);
  names.forEach((n) => p.join(n));
  p.start();
  const until = (stage) => { for (let i = 0; i < 1500 && p.stage !== stage; i++) { p.stage === 'action' && p.voters().forEach((v) => p.act(v, 1)); now.t = Math.max(now.t, p.deadline); p.tick(); } assert.equal(p.stage, stage); };
  return { p, now, until };
};
test('majority wins, the compass breaks ties, and nobody waits for a phone that left', () => {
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
  assert.equal(p.s.ch, 0);
});
test('bad input is refused', () => {
  const { p, until } = party(['A']);
  until('choose');
  for (const o of [-1, 9, 0.5, '0', null]) assert.equal(p.vote(0, o), false);
  assert.equal(p.vote(-1, 0), false);
  assert.equal(p.act(0, 1), false);
});
