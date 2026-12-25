'use strict';
// The profiles of all the story games: node --test profile/test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { execFileSync } = require('node:child_process');
const { Book, Album, read, point, PAIRS, SCALES } = require('./profile.mjs');
const GAMES = ['canopy', 'vesper', 'the-cold-keeps', '72-hours', 'naughty-list'], ALL = [...GAMES, 'late-checkout'];
const dir = (g, ...f) => path.join(__dirname, '..', g, ...f);
const load = async (g) => (g === 'late-checkout' ? import(dir(g, 'story/character.js')) : require(dir(g, 'story/character')));
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// A room of people with tempers of their own plays a game to its end. No names: only the big screen is there.
function night(Party, names, seed) {
  const r = rng(seed), now = { t: 1 }, p = new Party(() => now.t, r), over = () => ['end', 'ending'].includes(p.stage);
  names.forEach((n) => p.join(n));
  const seats = names.length ? names.map((_, i) => i) : [-1], temper = seats.map(() => SCALES.map(() => r() * 4 - 2));
  p.start();
  for (let i = 0; i < 4000 && !over(); i++) {
    if (p.stage === 'choose') {
      const { tags } = p.book.now, t0 = now.t;
      seats.map((s, k) => {
        const want = tags.map((t) => point(t).reduce((a, x, j) => a + x * temper[k][j], 2 * r()));
        return { s, ms: 500 + r() * r() * 30000, o: want.map((w, o) => [w, o]).filter(([, o]) => !p.cur.no?.[o]).sort((a, b) => b[0] - a[0])[0][1] };
      }).sort((a, b) => a.ms - b.ms).forEach(({ s, ms, o }) => ((now.t = t0 + ms), p.vote(s, o)));
    } else if (p.stage === 'look') {
      for (const s of seats) for (let k = 0; k < 30; k++) p.look(s, Math.floor(r() * p.cur.spots.length));
      seats.forEach((s) => p.ready(s));
      continue;
    } else if (p.stage === 'action') seats.forEach((s) => p.act(s, r()));
    now.t = Math.max(now.t + 1, p.deadline);
    p.tick();
  }
  // a night that was over after two questions says nothing about anybody, and gets no pages (The Vesper leaves on time)
  if (over() && !p.album && p.book.asks().length < 3) return night(Party, names, seed + 1000);
  return { p, now };
}

test('every game has the same, latest copy', () => execFileSync(process.execPath, [path.join(__dirname, 'copy.js'), '--check']));

test('every answer in every game says something, or says on purpose that it does not', async () => {
  for (const g of GAMES) {
    const { tags } = await load(g), { nodes } = require(dir(g, 'story'));
    for (const n of Object.values(nodes)) {
      const count = n.choice ? n.choice.options.length : n.search ? n.search.spots.length + 1 : 0;
      if (count || tags[n.id]) assert.equal(tags[n.id]?.length, count, `${g} ${n.id}: one entry in story/character.js for every answer`);
    }
    Object.values(tags).flat().forEach(point);
  }
  const { tags } = await load('late-checkout'), story = JSON.parse(fs.readFileSync(dir('late-checkout', 'story/story.json')));
  const to = Object.values(story.nodes).flatMap((n) => (n.ask?.a || []).map((a) => a.to));
  assert.deepEqual([...new Set(to)].filter((t) => tags[t] === undefined), []);
  Object.values(tags).forEach(point);
});

test('every kind of person has a page, and every character has something to say', async () => {
  for (const g of ALL) {
    const { cards, cast, words } = await load(g);
    assert.deepEqual(Object.keys(cards).sort(), [...PAIRS].sort(), g);
    assert.equal(new Set(Object.values(cards).map(([t]) => t)).size, 24, g + ': two pages with one title');
    for (const [t, l] of [...Object.values(cards), words.late]) assert.ok(t.length < 34 && l.length > 20 && l.length < 135, `${g}: ${t}`);
    for (const [who, c] of Object.entries(cast)) assert.ok(c.says.length >= 2 && point(c.is).some(Boolean), `${g} ${who}`);
  }
});

test('any number of people get a page each, all different, and the numbers add up', () => {
  for (const g of GAMES) {
    const { Party } = require(dir(g, 'engine')), seen = new Map(), likes = new Set();
    for (let seed = 1; seed <= 90; seed++) {
      const names = Array.from({ length: [0, 1, 2, 3, 5, 12][seed % 6] }, (_, i) => 'P' + i), { p } = night(Party, names, seed), { cards, group } = p.album;
      assert.equal(cards.length, names.length || 1, g);
      assert.equal(new Set(cards.map((c) => c.title)).size, cards.length, g + ': two people with one page');
      assert.equal(!!group, names.length > 1);
      const prizes = cards.map((c) => c.award).filter(Boolean);
      assert.equal(new Set(prizes).size, prizes.length);
      for (const c of cards) {
        seen.set(c.title, (seen.get(c.title) || 0) + 1);
        likes.add(c.like.who);
        assert.ok(c.facts.length >= 1 && c.facts.length <= 4 && c.scales.every((s) => Math.abs(s.at) <= 1) && c.moment.said);
        assert.ok(!/undefined|NaN|null/.test(JSON.stringify({ ...c, who: 0, few: 0 })), JSON.stringify(c));
      }
      if (group) assert.ok(group.title && group.notes.length && !/undefined|NaN/.test(JSON.stringify(group)));
      assert.ok(JSON.stringify(p.view(-1)).length < 60000);
    }
    assert.equal(seen.size, 24, `${g}: some people never turn up: ${24 - seen.size}`);
    const most = Math.max(...seen.values()) / [...seen.values()].reduce((a, b) => a + b);
    assert.ok(most < 0.14, `${g}: one page for everybody (${most})`);
    assert.equal(likes.size, Object.keys(require(dir(g, 'story/character')).cast).length, g + ': a character nobody resembles');
  }
});

test('the pages turn, phones wait for their own, and somebody who leaves takes their page along', () => {
  for (const g of GAMES) {
    const { Party } = require(dir(g, 'engine')), { p, now } = night(Party, ['A', 'B', 'C'], 7);
    assert.equal(p.view(-1).album.page, 0);
    assert.equal(p.view(1).album.card, null);
    assert.equal(p.turn(-1), false);
    assert.ok(p.deadline, 'with phones waiting, the ending does not stay for ever');
    now.t = p.deadline; p.tick();
    assert.equal(p.view(-1).album.card.name, 'A');
    assert.equal(p.view(0).album.card.name, 'A');
    assert.equal(p.view(1).album.card, null);
    assert.ok(!('who' in p.view(0).album.card));
    for (const d of [0, 2, -2, 0.5, '1', null]) assert.equal(p.turn(d), false);
    now.t = p.deadline; p.tick();
    assert.equal(p.view(1).album.card.seat, 1);
    p.people[0].online = false;
    p.remove(0);
    assert.equal(p.view(-1).album.card.name, 'B', 'the open page stays open');
    assert.equal(p.view(0).album.card.name, 'B');
    assert.equal(p.view(0).album.card.seat, 0);
    p.advance(); p.advance();
    assert.deepEqual(p.view(-1).album.all.cards.map((c) => c.name), ['B', 'C']);
    assert.equal(p.deadline, 0);
    assert.equal(p.advance(), false);
    p.start();
    assert.equal(p.album, null);
  }
});

test('somebody who hardly voted is not made up', () => {
  for (const g of GAMES) {
    const { Party } = require(dir(g, 'engine')), { p } = night(Party, ['A', 'B'], 3);
    p.join('Late');
    p.portraits();
    const c = p.view(2).album && p.album.cards[2];
    assert.ok(c.few && !c.scales);
    assert.equal(p.album.last, 4);
  }
});

test('what a person does decides what is said about them', () => {
  const data = { cards: Object.fromEntries(PAIRS.map((k) => [k, [k, k]])), cast: { X: { is: 'heart', says: ['x', 'y'] }, Y: { is: 'steel', says: ['x', 'y'] } }, words: { tie: 'the tie', late: ['late', 'late'] } };
  const a = {}, b = {}, book = new Book(), tags = ['heart honest', 'steel sly', ''];
  for (let i = 0; i < 8; i++) {
    book.ask('q' + i, 'Q' + i + '?', ['Help.', 'Leave.', 'Wait.'], tags, null, i * 1e5);
    book.hand(a, 0, i * 1e5 + 1000);
    book.hand(b, 0, i * 1e5 + 2000);
    book.hand(b, 1, i * 1e5 + 9000);
    book.settle(0, a);
  }
  const { pages, group } = read(book, [{ who: a, name: 'A' }, { who: b, name: 'B' }], data, { speak: (_, text) => ({ text }) });
  assert.deepEqual(pages.map((p) => [p.title, p.like.who]), [['heart honest', 'X'], ['steel sly', 'Y']]);
  assert.ok(pages[0].scales[0].at > 0.7 && pages[1].scales[0].at < -0.7 && pages[0].scales[1].at === 0);
  assert.equal(pages[1].moment.said, 'Leave');
  assert.ok(pages[1].moment.lost && pages[1].facts.some((f) => f.n === '8' && /changed your answer/.test(f.t)) && pages[1].facts.some((f) => f.n === '0/8'));
  assert.ok(pages[0].facts.some((f) => f.t === 'Ties you broke with the tie') && group.notes[0].n === '1–1');
  assert.equal(new Album({ pages, group }).last, 3);
});

test('whoever you are most like has a face and a voice', async () => {
  const face = { canopy: (w) => `public/refs/${w}_face.webp`, 'late-checkout': (w) => `public/img/staff/${w}.jpg` };
  for (const g of ALL) for (const who of Object.keys((await load(g)).cast)) assert.ok(fs.existsSync(dir(g, (face[g] || ((w) => `public/cast/${w}.webp`))(who))), `${g}: no picture of ${who}`);
  for (const g of GAMES) {
    const { Party } = require(dir(g, 'engine')), clips = new Set();
    for (let i = 1; i <= 25; i++) for (const c of night(Party, ['A', 'B', 'C', 'D', 'E', 'F'], i).p.album.cards) clips.add(c.like.clip);
    assert.ok(clips.size > 8);
    for (const c of clips) assert.ok(fs.existsSync(dir(g, 'public/voice', c + '.mp3')), `${g}: ${c} is not recorded; run its tools/voices.py`);
  }
});

test('going back a chapter in The Cold Keeps forgets the answers it undoes', () => {
  const { Party } = require(dir('the-cold-keeps', 'engine'));
  for (let i = 1; i < 60; i++) {
    const { p } = night(Party, ['A', 'B', 'C'], i), ch = p.saves.length - 1;
    if (ch < 1) continue;
    const before = p.book.pages.length;
    assert.ok(p.retry(ch));
    assert.equal(p.album, null);
    assert.ok(p.book.pages.length < before && p.book.pages.length > 0);
    return;
  }
  assert.fail('nobody got past the first chapter');
});

test('Late Checkout reads its appraisal from the answers it keeps', async () => {
  const E = await import(dir('late-checkout', 'story/engine.js')), { tags, cards, cast } = await load('late-checkout'), story = JSON.parse(fs.readFileSync(dir('late-checkout', 'story/story.json')));
  // the page imports its neighbours the way the server serves them
  const tmp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'appraisal-'));
  fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
  for (const [f, from] of [['engine.js', 'story'], ['profile.mjs', 'story'], ['character.js', 'story'], ['who.js', 'public'], ['look.js', 'public'], ['appraisal.js', 'public']]) fs.copyFileSync(dir('late-checkout', from, f), path.join(tmp, f));
  const { appraise, appraiseAll, leaf, sheet } = await import(path.join(tmp, 'appraisal.js')), titles = new Set();
  for (let seed = 1; seed <= 400; seed++) {
    const r = rng(seed), trail = [];
    let name = story.start, s = E.fresh();
    for (let i = 0; i < 200; i++) {
      const e = E.enter(story, name, s);
      s = e.state;
      if (e.node.end) break;
      if (!e.node.ask) { name = E.onward(e.node, s); continue; }
      const l = E.answers(e.node, s), a = l[Math.floor(r() * l.length)];
      trail.push({ name, s, t: a.t, q: e.node.ask.q, to: a.to, ...(seed % 2 ? { ms: 900 + r() * 9000, pct: Math.ceil(r() * 100) } : {}) });
      assert.ok(a.to in tags);
      name = a.to;
    }
    const c = appraise(story, JSON.parse(JSON.stringify(trail))), html = sheet(c);
    if (trail.length < 3) assert.ok(c.few);
    else {
      assert.ok(cards[c.pair] && cast[c.like.who] && c.scales.every((x) => Math.abs(x.at) <= 1));
      titles.add(c.title);
    }
    assert.doesNotMatch(html, /NaN|undefined|null/);
  }
  assert.ok(titles.size > 12, `only ${titles.size} positions`);
  assert.ok(appraise(story, []).few);
  // with friends: everybody who answered gets a page, whoever broke a tie is told so, and somebody who has gone is left out
  const people = [{ id: 1, name: 'A' }, { id: 4, name: 'B' }, { id: 9, name: 'C' }], trail = [];
  let name = story.start, s = E.fresh();
  for (let i = 0; i < 200; i++) {
    const e = E.enter(story, name, s);
    s = e.state;
    if (e.node.end) break;
    if (!e.node.ask) { name = E.onward(e.node, s); continue; }
    const l = E.answers(e.node, s);
    trail.push({ name, s, t: l[0].t, q: e.node.ask.q, to: l[0].to, by: [[1, l[0].to, 2000, 0], [4, l[1].to, 9000, 2], [9, l.at(-1).to, 12000, 0], [77, l[0].to, 1, 0]], key: 1 });
    name = l[0].to;
  }
  const all = appraiseAll(story, JSON.parse(JSON.stringify(trail)), people);
  assert.deepEqual(all.pages.map((p) => p.name), ['A', 'B', 'C']);
  assert.equal(new Set(all.pages.map((p) => p.title)).size, 3);
  assert.ok(all.pages[1].facts.some((f) => f.n === String(2 * trail.length)), 'changed answers are counted');
  const album = new Album(all);
  while (album.page < album.last) { album.turn(1); assert.doesNotMatch(leaf(album.see(null, people)), /NaN|undefined|null/); }
});
