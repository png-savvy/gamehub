'use strict';
// Joining in the middle of a story: node --test late/test.js. Late Checkout keeps its vote in the browser and is not in here.
const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const GAMES = ['canopy', 'vesper', 'the-cold-keeps', '72-hours', 'naughty-list'], END = ['end', 'ending'];
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const party = (g, seed = 1) => { const now = { t: 1 }, p = new (require(path.join(__dirname, '..', g, 'engine')).Party)(() => now.t, rng(seed)); return { p, now }; };
const step = ({ p, now }) => { now.t = Math.max(now.t + 1, p.deadline); p.tick(); };
const open = (p) => p.cur.options.map((_, i) => i).filter((i) => !p.cur.no?.[i]);
// the big screen, alone, plays on until the story gets to this stage
function alone(g, stage) {
  for (let seed = 1; seed < 40; seed++) {
    const r = party(g, seed), { p } = r;
    p.start();
    for (let i = 0; i < 6000 && !END.includes(p.stage); i++) {
      if (p.stage === stage && (stage === 'look' || p.log.length)) return r;
      if (p.stage === 'choose') p.vote(-1, open(p)[Math.floor(p.rand() * open(p).length)]);
      else if (p.stage === 'action') p.act(-1, 1);
      else if (p.stage === 'look') { for (let k = 0; k < p.cur.spots.length; k++) p.look(-1, k); p.ready(-1); continue; }
      step(r);
    }
  }
  return null;
}

for (const g of GAMES) {
  test(`${g}: a phone joins somebody who plays alone, is told what they missed, and votes`, () => {
    const r = alone(g, 'choose'), { p } = r;
    assert.equal(p.join('Ana'), 0);
    assert.ok(p.view(0).missed.length && p.view(0).missed.every((t) => typeof t === 'string' && t));
    assert.equal(p.view(-1).missed, undefined);
    assert.equal(p.vote(-1, open(p)[0]), false, 'the phone decides from now on');
    assert.ok(p.vote(0, open(p)[0]));
    step(r);
    assert.equal(p.stage, 'result');
    assert.equal(p.view(0).missed, undefined, 'after their first vote they know as much as anybody');
  });
  test(`${g}: a test of quick hands stays with whoever was taking it`, () => {
    const r = alone(g, 'action'), { p } = r;
    p.join('Ana');
    assert.equal(p.view(0).mine, false);
    if (g === 'canopy') assert.equal(p.view(-1).mine, true);
    else assert.equal(p.view(-1).solo, true, 'the big screen keeps its button');
    assert.equal(p.act(0, 0), false);
    assert.ok(p.act(-1, 1));
    step(r);
    assert.equal(p.stage, 'actionDone');
    assert.equal(p.cur.ok, true);
  });
  test(`${g}: nobody is late in the lobby, or when the story is told again`, () => {
    const { p } = party(g);
    p.join('Ana'); p.start(); p.join('Ben');
    assert.deepEqual([p.people[0].late, p.people[1].late], [false, true]);
    assert.equal(p.view(0).missed, undefined);
    p.start();
    assert.equal(p.view(1).missed, undefined);
  });
  test(`${g}: people come and go through whole stories, and every one of them ends`, () => {
    for (let seed = 1; seed <= 60; seed++) {
      const r = party(g, seed), { p } = r, x = rng(seed * 7);
      for (let k = 0; k < seed % 3; k++) p.join('P' + k);
      p.settings.timer = seed % 3;
      p.start();
      let n = 3;
      for (let i = 0; i < 6000 && !END.includes(p.stage); i++) {
        if (x() < 0.03 && p.people.length < 12) p.join('L' + n++);
        if (x() < 0.02 && p.people.length) { const who = p.people[Math.floor(x() * p.people.length)]; who.online = !who.online; p.presence(); }
        if (x() < 0.01) { const off = p.people.findIndex((q) => !q.online); if (off >= 0) p.remove(off); }
        for (const s of p.voters()) {
          if (p.stage === 'choose') p.vote(s, Math.floor(x() * p.cur.options.length));
          else if (p.stage === 'override') p.fine(s);
          else if (p.stage === 'action') p.act(s, x());
          else if (p.stage === 'look') { for (let k = 0; k < p.cur.spots.length; k++) p.look(s, k); p.ready(s); }
        }
        for (let s = -1; s < p.people.length; s++) { const v = p.view(s); assert.ok(!/undefined|NaN/.test(JSON.stringify(v))); const tie = v.lantern ?? v.captain; assert.ok(tie < p.people.length); }
        step(r);
      }
      assert.ok(END.includes(p.stage), `${g} ${seed}: stuck in ${p.stage}`);
      p.people.forEach((_, s) => p.view(s));
      p.join('Afterwards'); p.view(p.people.length - 1); while (p.turn(1)) p.people.forEach((_, s) => p.view(s));
    }
  });
}
for (const g of ['the-cold-keeps']) // the only one whose story has these at the moment
  test(`${g}: a newcomer while everybody is looking round does not leave anybody stuck`, () => {
    const r = alone(g, 'look') || party(g), { p } = r;
    if (p.stage !== 'look') return assert.fail('no look found');
    const seen = Object.keys(p.s.saw).length;
    p.look(-1, 0);
    p.join('Ana');
    if (g === 'the-cold-keeps') assert.ok(p.view(0).notes.length, 'what was found on the big screen is in the new notebook');
    p.join('Ben');
    for (const s of [0, 1]) { for (let k = 0; k < 2 * p.cur.spots?.length; k++) p.look(s, k % p.cur.spots.length); assert.ok(p.ready(s)); }
    assert.notEqual(p.stage, 'look');
    assert.ok(Object.keys(p.s.saw).length > seen);
  });
