'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { Party } = require('./games');

function create(game, count = 3) {
  const p = new Party();
  p.selected = game;
  p.people = Array.from({ length: count }, (_, i) => ({ name: 'P' + i, online: true }));
  p.start();
  return p;
}
function sendAll(p, fn) {
  for (let i = 0; i < p.people.length; i++) p.submit(i, fn(i));
}

for (const game of [0, 1])
  test('anonymous entries and one vote per person in game ' + game, () => {
    const p = create(game, 8);
    if (game === 1) {
      p.submit(0, [[999, 0, 0]]);
      assert.equal(p.answers.size, 0);
    }
    sendAll(p, (i) =>
      game === 1
        ? [
            [i, 2, 1],
            [i, 3, -1],
          ]
        : 'Entry ' + i,
    );
    assert.equal(p.stage, 'vote');
    assert(p.view(-1).entries.every((e) => e.author === undefined));
    p.submit(0, p.choices.indexOf(0));
    assert.equal(p.votes.size, 0);
    p.submit(0, p.choices.indexOf(1));
    p.submit(0, p.choices.indexOf(2));
    assert.equal(p.votes.get(0), p.choices.indexOf(1));
    for (let i = 1; i < 8; i++) p.submit(i, p.choices.indexOf(0));
    assert.equal(p.stage, 'reveal');
    assert.equal(p.people[0].score, 700);
    assert.equal(p.people[1].score, 100);
  });

test('Ghostwriter separates the real author, correct guesses and convincing fakes', () => {
  const p = create(2);
  sendAll(p, (i) => 'Answer ' + i);
  const [a, b] = [0, 1, 2].filter((i) => i !== p.subject);
  p.submit(p.subject, p.choices.indexOf(a));
  assert.equal(p.votes.size, 0);
  p.submit(a, p.choices.indexOf(p.subject));
  p.submit(b, p.choices.indexOf(a));
  assert.equal(p.people[a].score, 250);
  assert.equal(p.people[p.subject].score, 50);
  assert.equal(p.people[b].score, 0);
});
test('Split Decision keeps picks private and awards exact and close predictions', () => {
  const p = create(3);
  sendAll(p, (i) => i % 2);
  assert.deepEqual(p.view(-1).entries, [{}, {}, {}]);
  sendAll(p, (i) => i);
  assert.deepEqual(
    p.people.map((x) => x.score),
    [0, 70, 200],
  );
});
test('Odd Signal hides the other word and scores both sides', () => {
  const p = create(4);
  assert(!JSON.stringify(p.view(-1)).includes(p.words[1]));
  assert.equal(p.view(p.subject).secret, p.words[1]);
  p.submit(0, p.view(0).secret);
  assert.equal(p.answers.size, 0);
  sendAll(p, (i) => 'Clue ' + i);
  const [a, b] = [0, 1, 2].filter((i) => i !== p.subject);
  assert.equal(p.view(a).subject, undefined);
  assert.equal(p.view(a).secret, p.words[0]);
  p.submit(a, p.subject);
  p.submit(b, a);
  p.submit(p.subject, b);
  assert.equal(p.people[a].score, 150);
  assert.equal(p.people[p.subject].score, 80);
  assert.equal(p.view(-1).subject, p.subject);
});
test('timeouts, match length, tour and reset', () => {
  for (const game of [0, 10]) {
    const p = create(game);
    const n = game === 10 ? 10 : 3;
    assert.equal(new Set(p.order).size, game === 10 ? 10 : 1);
    for (let j = 0; j < n; j++) {
      p.advance();
      assert(p.view(-1).void);
      p.advance();
    }
    assert.equal(p.stage, 'final');
    p.start();
    assert.equal(p.round, 0);
  }
});

test('Sketch Relay assigns every drawing once and keeps subjects private', () => {
  for (const n of [3, 12]) {
    const p = create(5, n);
    assert(!p.view(-1).secret);
    const secrets = p.people.map((_, i) => p.view(i).secret);
    assert.equal(new Set(secrets).size, n);
    sendAll(p, (i) => [[i, 0, 0]]);
    assert.equal(p.view(-1).item, undefined);
    for (let i = 0; i < n; i++) {
      const s = p.view(i),
        author = p.partner.get(i);
      assert.notEqual(i, author);
      assert.equal(s.item[0][0], author);
      assert.equal(s.buttons.length, 6);
      assert.equal(s.buttons.find((b) => b.id === author).label, secrets[author]);
      p.submit(i, author);
    }
    assert(p.people.every((o) => o.score === 300));
  }
});
test('Second Guess withholds the answer until the final pick and rewards staying correct', () => {
  const p = create(6);
  const wrong = (p.key + 1) % 4;
  p.submit(0, 4);
  assert.equal(p.answers.size, 0);
  sendAll(p, (i) => (i ? wrong : p.key));
  assert.equal(p.view(1).key, undefined);
  assert.equal(p.view(1).histogram[wrong], 2);
  sendAll(p, (i) => (i === 2 ? wrong : p.key));
  assert.equal(p.view(-1).key, p.key);
  assert.deepEqual(
    p.people.map((o) => o.score),
    [200, 100, 0],
  );
});
test('Whose Lineup assigns a different author and does not leak their identity', () => {
  const p = create(7, 12);
  sendAll(p, (i) => 'memory ' + i);
  assert(!p.view(-1).item);
  assert.equal(new Set(p.partner.values()).size, 12);
  for (let i = 0; i < 12; i++) {
    const s = p.view(i);
    assert.equal(s.item, 'memory ' + p.partner.get(i));
    assert(!s.options.includes(i));
    assert(!s.entries);
    p.submit(i, p.partner.get(i));
  }
  assert(p.people.every((o) => o.score === 150));
});
test('Punchline Swap assigns anonymous partners and credits both writers', () => {
  const p = create(8, 12);
  sendAll(p, (i) => 'setup ' + i);
  assert.equal(p.stage, 'caption');
  assert.equal(p.view(-1).setup, undefined);
  sendAll(p, (i) => 'answer ' + i);
  for (let i = 0; i < 12; i++) {
    const s = p.view(i);
    assert.equal(s.options.length, 10);
    assert(s.entries.every((e) => e.author === undefined && e.writer === undefined));
    p.submit(i, s.options[0]);
  }
  assert.equal(
    p.people.reduce((sum, o) => sum + o.score, 0),
    12 * 120,
  );
});
test('Panic Auction checks budget, hides bids and cancels matching bids', () => {
  const p = create(9);
  p.submit(0, [5, 5, 1]);
  p.submit(1, [-1, 6, 5]);
  assert.equal(p.answers.size, 0);
  p.submit(0, [5, 5, 0]);
  p.submit(1, [5, 3, 2]);
  assert.equal(p.view(2).entries, undefined);
  p.submit(2, [4, 4, 2]);
  assert.deepEqual(p.winners, [2, 0, null]);
  assert.equal(p.people[0].score, p.prizes[1]);
  assert.equal(p.people[2].score, p.prizes[0]);
});
test('every mode can time out with no submissions without stalling or revealing stale entries', () => {
  for (let g = 0; g < 10; g++) {
    const p = create(g, 12);
    p.advance();
    assert(p.view(-1).void);
    assert.equal(p.stage, 'reveal');
    p.advance();
    assert.equal(p.stage, 'write');
  }
});
test('somebody can join at any moment of every game, and the game still ends', () => {
  const value = (p, i) =>
    p.game === 1 || p.game === 5
      ? [[i, 0, 0]]
      : p.game === 3
        ? i % 2
        : p.game === 6
          ? i % 4
          : p.game === 9
            ? [i % 11, 10 - (i % 11), 0]
            : 'Reply ' + i;
  const views = (p) => {
    for (let i = -1; i < p.people.length; i++) assert(!/undefined|NaN/.test(JSON.stringify(p.view(i))));
  };
  for (let game = 0; game < 10; game++)
    for (const when of ['write', 'caption', 'vote', 'reveal', 'final']) {
      const p = create(game);
      let late = -1;
      for (let k = 0; k < 40 && !(p.stage === 'final' && (late >= 0 || when === 'caption')); k++) {
        if (p.stage === when && late < 0) {
          p.people.forEach((o, i) => (o.score = 100 * (i + 1)));
          late = p.people.length;
          p.join('Late');
          assert.equal(p.people[late].score, 100, 'level with whoever is last');
          views(p);
        }
        const before = p.seq;
        for (let i = 0; i < p.people.length && p.seq === before; i++) {
          if (['write', 'caption'].includes(p.stage)) p.submit(i, value(p, i));
          else if (p.stage === 'vote' && p.options(i).length) p.submit(i, p.options(i)[0]);
        }
        views(p);
        if (p.seq === before) {
          assert(['reveal', 'final'].includes(p.stage), `game ${game}, joined in ${when}: nobody is left waiting in ${p.stage}`);
          p.advance();
        }
      }
      assert.equal(p.stage, 'final');
    }
});
test('a late player answers at once while answers are open, and only votes when they are not', () => {
  const p = create(0);
  p.submit(0, 'a');
  p.join('Late');
  p.submit(1, 'b');
  p.submit(2, 'c');
  assert.equal(p.stage, 'write', 'the round waits for the newcomer');
  p.submit(3, 'd');
  assert.equal(p.stage, 'vote');
  p.join('Later');
  assert.equal(p.view(4).options.length, 4);
  const pair = create(7);
  sendAll(pair, (i) => 'memory ' + i);
  pair.join('Late');
  assert.deepEqual(pair.view(3).options, [], 'this round has nobody left to pair them with');
  assert.equal(pair.view(3).item, undefined);
});
test('anybody can stop the clock, and it goes on where it was', () => {
  const p = create(0),
    seq = p.seq;
  p.deadline = Date.now() + 9000;
  p.pause(true);
  p.pause(true);
  assert.equal(p.deadline, 0);
  assert(p.view(1).paused && p.view(1).left > 8000);
  assert.equal(p.seq, seq, 'what people were writing is still theirs');
  p.pause(false);
  assert(p.deadline > Date.now() + 8000 && !p.view(-1).paused);
  p.pause(true);
  p.advance();
  assert(!p.view(-1).paused, 'the host can move on, and that ends the pause');
  p.phase('reveal');
  p.pause(true);
  assert(!p.view(-1).paused, 'there is no clock to stop');
});
