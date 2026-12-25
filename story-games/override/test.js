'use strict';
// The overrides of all the story games: node --test override/test.js. Late Checkout's vote runs in the browser; its room is tested in its own test.js.
const test = require('node:test'), assert = require('node:assert'), path = require('node:path');
const { Overrides, MOST } = require('./override.mjs');
const GAMES = ['canopy', 'vesper', 'the-cold-keeps', '72-hours', 'naughty-list'];

test('an override is spent once, and only somebody else can override it', () => {
  const v = new Overrides(1), here = ['a', 'b', 'c'], name = (w) => w.toUpperCase();
  assert.equal(v.fine('b', here), false, 'there is nothing to let stand yet');
  assert.equal(v.force('a', here, name), 'A overrode the vote.');
  assert.equal(v.force('a', here, name), '');
  assert.ok(v.fine('b', here));
  assert.deepEqual(v.able(here), ['c']);
  assert.equal(v.force('c', here, name), 'C overrode A.');
  assert.deepEqual(v.able(here), ['b'], 'a has none left, and b may mind this one');
  v.open();
  assert.equal(v.force('c', here, name), '');
  assert.equal(new Overrides(0).can('a', here), false);
  assert.equal(new Overrides(3).can('a', ['a']), false, 'it takes two');
  assert.equal(new Overrides(3).can(undefined, here), false);
});

const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const engine = (g) => require(path.join(__dirname, '..', g, 'engine'));
// a room that is brought to its next question
function room(g, names, each) {
  const now = { t: 1 }, p = new (engine(g).Party)(() => now.t, rng(1)), seats = names.map((_, i) => i);
  names.forEach((n) => p.join(n));
  p.settings.overrides = each;
  p.start();
  const step = () => ((now.t = Math.max(now.t + 1, p.deadline)), p.tick());
  const answers = () => p.cur.options.map((_, i) => i).filter((i) => !p.cur.no?.[i]);
  const on = () => {
    for (let i = 0; i < 3000 && (p.stage !== 'choose' || answers().length < 2); i++) {
      if (p.stage === 'look') { seats.forEach((s) => { for (let k = 0; k < 30; k++) p.look(s, k % p.cur.spots.length); p.ready(s); }); continue; }
      if (p.stage === 'action') seats.forEach((s) => p.act(s, 1));
      if (p.stage === 'choose') p.vote(0, answers()[0]);
      step();
    }
    assert.equal(p.stage, 'choose');
  };
  on();
  return { p, now, step, on, answers };
}

for (const g of GAMES) {
  test(`${g}: a vote nobody overrides takes no longer than it did without overrides`, () => {
    const ends = [0, 3].map((each) => {
      const { p, now, answers } = room(g, ['Ana', 'Ben', 'Cy'], each), [o] = answers(), t = now.t;
      [0, 1, 2].forEach((s) => p.vote(s, o));
      now.t = p.deadline; p.tick();
      assert.equal(p.stage, 'result', 'straight to what happened');
      assert.equal(p.cur.picked, o);
      assert.equal(p.view(0).forced, '');
      return now.t - t;
    });
    assert.equal(ends[0], ends[1]);
  });
  test(`${g}: one person can force their answer, and it stands unless somebody overrides that`, () => {
    const { p, step, answers } = room(g, ['Ana', 'Ben', 'Cy'], 1), [o, other] = answers(), log = p.log.length;
    p.vote(0, o); p.vote(1, o);
    assert.equal(p.view(2).can, true);
    assert.equal(p.view(-1).can, false);
    for (const bad of [-1, 99, 0.5, '0', null, undefined]) assert.equal(p.force(2, bad), false);
    assert.equal(p.force(-1, o), false, 'the big screen has none');
    const seq = p.seq;
    assert.ok(p.force(2, other));
    assert.equal(p.stage, 'override');
    assert.notEqual(p.seq, seq, 'a tap that was meant for the vote must not count here');
    assert.equal(p.view(0).forced, 'Cy overrode the vote.');
    assert.deepEqual([p.view(0).can, p.view(2).can, p.view(-1).picked, p.view(-1).by], [true, false, other, 2]);
    assert.equal(p.log.length, log, 'nothing has happened in the story yet');
    assert.equal(p.vote(0, o), false);
    assert.equal(p.force(2, o), false, 'nobody overrides themselves');
    assert.equal(p.force(0, other), false, 'nor with the same answer');
    assert.equal(p.advance(), false, 'the big screen cannot hurry past it');
    step();
    assert.equal(p.stage, 'result');
    assert.equal(p.cur.picked, other);
    assert.equal(p.view(1).forced, 'Cy overrode the vote.');
    assert.deepEqual(p.view(1).people.map((x) => x.overrides), [1, 1, 0]);
    const page = p.book.pages.findLast((x) => x.kind === 'ask');
    assert.deepEqual([page.picked, page.by.get(p.people[0]).o, page.by.get(p.people[2]).o], [other, o, other]);
  });
  test(`${g}: an override can be overridden, and when nobody is left who could, it is settled at once`, () => {
    const { p, answers, on, step } = room(g, ['Ana', 'Ben'], 1), [o, other] = answers();
    assert.ok(p.force(0, o));
    assert.ok(p.force(1, other));
    assert.equal(p.stage, 'result');
    assert.equal(p.cur.picked, other);
    assert.equal(p.view(-1).forced, 'Ben overrode Ana.');
    step(); on();
    assert.equal(p.view(0).can, false);
    assert.equal(p.force(0, answers()[0]), false, 'spent for the whole story');
  });
  test(`${g}: letting it stand, leaving and pausing`, () => {
    const { p, now, answers } = room(g, ['Ana', 'Ben', 'Cy'], 2), [o] = answers();
    assert.equal(p.fine(0), false);
    assert.ok(p.pause());
    assert.equal(p.force(0, o), false);
    p.pause();
    p.force(0, o);
    assert.ok(p.pause());
    assert.equal(p.force(1, answers()[1]), false);
    now.t += 60000;
    assert.equal(p.tick(), false);
    p.pause();
    assert.ok(p.fine(1));
    assert.equal(p.stage, 'override');
    p.people[2].online = false;
    p.presence();
    assert.equal(p.stage, 'result', 'nobody waits for a phone that is gone');
  });
  test(`${g}: a single phone, or no overrides: there is no button`, () => {
    for (const [names, each] of [[['Ana', 'Ben'], 0], [['Ana'], 3]]) {
      const { p, answers } = room(g, names, each);
      assert.equal(p.view(0).can, false);
      assert.equal(p.force(0, answers()[0]), false);
    }
  });
  test(`${g}: whole nights of arguing always end, and nobody spends more than they had`, () => {
    let all = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const r = rng(seed), now = { t: 1 }, each = 1 + (seed % MOST), p = new (engine(g).Party)(() => now.t, r), n = 2 + (seed % 11);
      let spent = 0;
      for (let k = 0; k < n; k++) p.join('P' + k);
      p.settings.overrides = each;
      p.start();
      for (let i = 0; i < 4000 && !['end', 'ending'].includes(p.stage); i++) {
        for (let s = 0; s < n; s++) {
          const o = Math.floor(r() * (p.cur.options?.length || 1));
          if (['choose', 'override'].includes(p.stage) && r() < 0.1) spent += p.force(s, o);
          else if (p.stage === 'choose') p.vote(s, o);
          else if (p.stage === 'override') p.fine(s);
          else if (p.stage === 'look') { for (let k = 0; k < 30; k++) p.look(s, Math.floor(r() * p.cur.spots.length)); p.ready(s); }
          else if (p.stage === 'action') p.act(s, r());
          assert.ok(!/undefined|NaN/.test(JSON.stringify(p.view(s))));
        }
        now.t = Math.max(now.t + 1, p.deadline);
        p.tick();
      }
      assert.ok(['end', 'ending'].includes(p.stage), `${g} ${seed}: ${p.stage}`);
      assert.ok(spent <= n * each);
      all += spent;
      assert.equal(spent, p.people.reduce((a, who) => a + each - p.overrides.left(who), 0));
      assert.equal(p.book.pages.filter((x) => x.kind === 'forced').length, spent);
    }
    assert.ok(all > 60);
  });
}
