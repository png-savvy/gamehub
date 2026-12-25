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

test('thirty endings have thirty roads: every part of the story has one way in, and no road ever joins another', () => {
  const from = {}; // part > the parts that lead to it
  for (const n of Object.values(STORY.nodes))
    for (const id of STORY.leads(n)) {
      const to = STORY.nodes[id];
      assert.ok(to, `${n.id} leads to ${id}, which does not exist`);
      if (to.part === n.part) continue;
      assert.equal(STORY.parts[to.part][0], id, `${n.id} walks into the middle of ${to.part}`);
      (from[to.part] ||= new Set()).add(n.part);
    }
  for (const part of Object.keys(STORY.parts)) assert.equal(from[part]?.size || 0, part === STORY.nodes[STORY.start].part ? 0 : 1, `${part} can be reached from ${[...(from[part] || [])]}`);
  const road = (part) => (from[part] ? [...road([...from[part]][0]), part] : [part]);
  assert.equal(new Set(ends.map((n) => road(n.part).join(' > '))).size, 30);
  // what differs between two answers that do not fork never brings anybody onto somebody else's road
  for (const n of ends) assert.equal(STORY.parts[n.part].filter((id) => STORY.nodes[id].end).length, 1, n.part);
});
test('every scene, answer and ending can be reached, and every random run ends', () => {
  const seen = new Set(scenes.map((x) => x.id));
  assert.deepEqual(Object.keys(STORY.nodes).filter((n) => !seen.has(n)), []);
  const open = new Set();
  for (const { id, node, s } of scenes) node.choice?.options.forEach((o, i) => (!o.if || o.if(s)) && !o.no?.(s) && open.add(id + i));
  for (const n of Object.values(STORY.nodes)) n.choice?.options.forEach((o, i) => (assert.ok(open.has(n.id + i), `${n.id}: nobody can ever pick "${o.t}"`), assert.ok(o.after && o.note, String(o.t))));
  for (const r of runs) assert.equal(r.party.stage, 'end');
  assert.equal(new Set(runs.map((r) => r.party.cur.ending.n)).size, 30);
});
test('there are thirty endings, each with its own title, words and a fate for everybody', () => {
  assert.deepEqual(ends.map((n) => n.end.n).sort((a, b) => a - b), Array.from({ length: 30 }, (_, i) => i + 1));
  assert.equal(new Set(ends.map((n) => n.end.title)).size, 30);
  for (const { node, s } of scenes) {
    if (!node.end) continue;
    const text = STORY.at(node.end.text, s);
    assert.ok(node.end.title && node.end.kicker && text.length > 60 && text.length < 325 && !/undefined/.test(text), node.end.title); // more than that needs scrolling
    for (const [who, fate] of STORY.fates(node, s)) assert.ok(fate && fate.length < 80, `${node.end.title}: ${who}`);
  }
  for (const { party } of runs) {
    const e = party.view(-1);
    assert.equal(e.total, 30);
    assert.deepEqual(e.fates.map((f) => f.name), ['Rosa', 'Teo', 'Sam', 'Grant', 'Vargas']);
    assert.ok(e.log.length > 5 && e.log.every((l) => l.title && typeof l.after === 'string' && l.after), 'an answer without a consequence');
  }
});
const FOUR = ['ROSA', 'TEO', 'SAM', 'GRANT'];
// Pictures of somebody who is not with the group any more: the other boat, the man on the runway, the man under the tarpaulin.
const APART = new Set(['a2b1a_wheel', 'a2b2_boat', 'c2_pass', 'c2b_slip']);
const LOOKING = /^(sky|crown)$/; // the plane from outside: whoever speaks is in it
// Shots of what the speaker is looking at: a falling plane, an empty hammock, the other boat, the man at the gate.
const POINTED = new Set(['ana_waits', 'empty_hammock', 'gull_skims', 'takeoff', 'boats_smash', 'empty_water', 'pink_dolphin', 'rapids_ahead', 'vargas_rifle', 'yard_gate_far', 'tarp', 'tarp_brito', 'clinic_wreck_wide']);
test('whoever speaks is there, and is in the picture unless it shows what they are looking at', () => {
  const done = new Set();
  for (const { id, s, lines } of scenes)
    for (const l of lines) {
      const key = [id, l.clip, l.shot, s.here].join();
      if (done.has(key)) continue;
      done.add(key);
      assert.ok(STORY.cast[l.who], l.who);
      assert.ok(l.text.length < 210, 'too long to read: ' + l.text);
      const name = l.shot.split('+')[0], shot = STORY.stage.SHOTS[name];
      assert.ok(shot, `${id}: nobody has staged ${name}`);
      const t = STORY.stage.tableau(l.shot, l.who, l.mood, s, {});
      if (FOUR.includes(l.who) && !l.radio && !APART.has(id)) assert.ok(s.here.includes(l.who) || t.on[l.who] || POINTED.has(name), `${id}: ${l.who} speaks, and is not there: ${l.text}`);
      const m = /^(cu|med|two):(.+)$/.exec(t.cam);
      if (m) for (const who of m[2].split(',')) assert.ok(t.on[who], `${id}: camera on ${who}, who is not on stage`);
      if (!l.radio && !l.thought && !t.cam.startsWith('detail') && !LOOKING.test(t.set) && !POINTED.has(name)) assert.ok(t.on[l.who], `${id}: ${l.who} says "${l.text}" and is not in the picture (${l.shot})`);
    }
});
test('every line says how it is acted, and its pauses stay out of the subtitles', () => {
  const moods = new Set(['calm', 'warm', 'sly', 'stern', 'sad', 'worry', 'angry', 'afraid', 'shock', 'tired']);
  for (const l of new Set(scenes.flatMap((x) => x.lines))) assert.ok(moods.has(l.mood) && !l.text.includes('|') && !/  /.test(l.text), l.text);
});
test('the clock only runs down, never past nothing, and a village that was saved had hours left', () => {
  for (const { id, node, s } of scenes) {
    assert.ok(s.hours >= 0 && s.hours <= 72, `${id} ${s.hours}`);
    if (node.end && node.end.n % 3) assert.ok(s.hours > 0, `${id} ${s.hours}`);
  }
});
test('every shot is staged', () => {
  for (const [id, [pic]] of Object.entries(STORY.stage.SHOTS)) assert.ok(STORY.stage.PICTURES[pic], id);
});
test('every spoken line has a recording', () => {
  assert.deepEqual(Object.entries(spoken).filter(([clip]) => !fs.existsSync(`${__dirname}/public/voice/${clip}.mp3`)).map(([, l]) => l.text), []);
});
test('every sound the game asks for has been rendered', () => {
  const src = fs.readFileSync(`${__dirname}/public/sound.js`, 'utf8'), app = fs.readFileSync(`${__dirname}/public/app.js`, 'utf8');
  const need = new Set(scenes.flatMap((x) => x.lines).map((l) => l.fx).filter(Boolean));
  for (const n of ['choose', 'punch', 'vote1', 'vote4', 'action', 'dive', 'ok', 'fail', 'crash_soft', 'crash_hard', 'title', 'title_after', 'radio_off', 'bed_radio']) need.add(n);
  const places = src.slice(src.indexOf('const PLACES'), src.indexOf('const GROUPS'));
  for (const [, n] of places.matchAll(/room: '(\w+)'/g)) need.add('room_' + n);
  for (const [, n] of places.matchAll(/\['(\w+)', [\d.]+\]/g)) need.add('bed_' + n);
  for (const [, n, k] of places.matchAll(/\['(\w+)', (\d), [\d.]+, [\d.]+, [\d.]+\]/g)) for (let i = 1; i <= k; i++) need.add(n + i);
  for (const [, parts] of src.matchAll(/(?:story|dread): \[([^\]]+)\]/g)) for (const [, n] of parts.matchAll(/'(\w+)'/g)) need.add('score_' + n);
  assert.ok(need.size > 70);
  assert.deepEqual([...need].filter((n) => !fs.existsSync(`${__dirname}/public/audio/${n}.mp3`)), []);
  for (const { id, node, s } of scenes) assert.ok(places.includes(`\n  ${STORY.at(node.amb, s)}: `), `${id} ${STORY.at(node.amb, s)}`);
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
