// A copy. Edit story-games/profile/profile.mjs, then run: node story-games/profile/copy.js
// Who were you in this story? Watches what each person votes for, and at the end says what kind of person does that.
// Shared by the five story games. This is the original: `node ../profile/copy.js` puts a copy in every game's story/ folder,
// because each game has to run (and be built) on its own. What a game says about people is in its story/character.js:
//   tags   { node: ['bold', 'careful sly', ...] }  what choosing each answer says about you, in the order the answers are written
//   cards  { 'heart bold': [title, line], ... }    one for every pair of leanings from different scales, 24 in all
//   cast   { WHO: { is: 'steel sly', says: [...] } }  the characters, on the same scales, and what they say to somebody like them
//   words  { tie, late: [title, line] }            what the tie-breaker is called; what we say of somebody we hardly saw
export const SCALES = [
  { a: 'heart', b: 'steel', la: 'People first', lb: 'Job first' },
  { a: 'bold', b: 'careful', la: 'Leaps', lb: 'Looks' },
  { a: 'honest', b: 'sly', la: 'Says it', lb: 'Hides it' },
  { a: 'trust', b: 'wary', la: 'Trusts', lb: 'Checks' },
];
const POLES = Object.fromEntries(SCALES.flatMap((s, i) => [[s.a, [i, 1]], [s.b, [i, -1]]]));
export const PAIRS = SCALES.flatMap((s, i) => SCALES.slice(i + 1).flatMap((t) => [s.a, s.b].flatMap((p) => [t.a, t.b].map((q) => `${p} ${q}`))));
// 'heart bold!' becomes a point on the four scales; ! counts double
export function point(tag) {
  const v = [0, 0, 0, 0];
  for (const w of String(tag || '').split(' ').filter(Boolean)) {
    const pole = POLES[w.replace('!', '')];
    if (!pole) throw new Error('no such leaning: ' + w);
    v[pole[0]] += pole[1] * (w.endsWith('!') ? 2 : 1);
  }
  return v;
}
const dot = (a, b) => a.reduce((n, x, i) => n + x * b[i], 0);
const size = (a) => Math.sqrt(dot(a, a));
const like = (a, b) => dot(a, b) / (size(a) * size(b) || 1);
const mean = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
// What an answer says is judged against the other answers that were open: nobody is kind for picking the only door.
const against = (open, tag) => point(tag).map((x, i) => x - mean(open.map((t) => point(t)[i])));

// ---------- the book: everything everybody did, page by page ----------
export class Book {
  constructor() {
    this.pages = [];
    this.now = null;
  }
  // a question opens. tags and labels are the answers on offer; no[i] is why an answer is shut
  ask(id, q, labels, tags, no, t) {
    this.now = { kind: 'ask', id, q, labels, tags, open: tags.filter((_, i) => !no?.[i]), at: t, by: new Map() };
  }
  hand(who, o, t) {
    const n = this.now, was = n.by.get(who);
    if (was?.o === o) return;
    n.by.set(who, { o, ms: t - n.at, turns: was ? was.turns + 1 : 0 });
  }
  // the clock stood still while the game was paused
  wait(ms) {
    if (this.now) this.now.at += ms;
  }
  settle(picked, breaker) {
    this.pages.push({ ...this.now, picked, breaker });
    this.now = null;
  }
  hands(scores) {
    this.pages.push({ kind: 'hands', by: new Map(scores) });
  }
  // somebody overrode the vote, or somebody else's override
  forced(who) {
    this.pages.push({ kind: 'forced', by: new Map([[who, 1]]) });
  }
  found(who, what) {
    this.pages.push({ kind: 'found', by: new Map([[who, what]]) });
  }
  asks(who) {
    return this.pages.filter((p) => p.kind === 'ask' && (!who || p.by.has(who)));
  }
  mine(who, kind) {
    return this.pages.filter((p) => p.kind === kind && p.by.has(who)).map((p) => p.by.get(who));
  }
  // Where somebody stands on the four scales. 0 is what you would get by throwing dice, 2 is hard to do by accident.
  lean(who) {
    const sum = [0, 0, 0, 0], room = [0.6, 0.6, 0.6, 0.6];
    for (const p of this.asks(who)) for (const v of who ? [p.by.get(who)] : p.by.values()) {
      const d = against(p.open, p.tags[v.o]);
      for (const i of [0, 1, 2, 3]) {
        sum[i] += d[i];
        room[i] += mean(p.open.map((t) => against(p.open, t)[i] ** 2));
      }
    }
    return sum.map((x, i) => x / Math.sqrt(room[i]));
  }
}

// ---------- reading it ----------
const secs = (ms) => (ms < 9950 ? (ms / 1000).toFixed(1) : ms < 60000 ? String(Math.round(ms / 1000)) : `${Math.floor(ms / 60000)}:${String(Math.round((ms % 60000) / 1000)).padStart(2, '0')}`) + (ms < 60000 ? ' s' : '');
const time = (n) => (n === 1 ? 'Time' : 'Times');
const vary = (l) => { const m = mean(l), s = Math.sqrt(mean(l.map((x) => (x - m) ** 2))); return l.map((x) => (s > 1e-9 ? (x - m) / s : 0)); };
// Best matches first, and nobody shares one while there are others to go round.
function deal(people, things, fit, again) {
  const got = new Map(), used = new Map();
  while (got.size < people.length) {
    let best = null;
    for (const p of people) if (!got.has(p)) for (const t of things) {
      const n = fit(p, t) - again * (used.get(t) || 0);
      if (!best || n > best.n) best = { p, t, n };
    }
    got.set(best.p, best.t);
    used.set(best.t, (used.get(best.t) || 0) + 1);
  }
  return got;
}
const AWARDS = [
  ['Quickest to answer', (r) => -r.ms], ['Slowest to answer', (r) => r.ms], ['Changed their mind the most', (r) => r.turns], ['The lone voice', (r) => r.lone],
  ['Really in charge', (r) => r.way], ['Overruled the most', (r) => -r.way], ['Steadiest hands', (r) => r.hands ?? NaN], ['All thumbs', (r) => (r.hands === null ? NaN : -r.hands)],
  ['Overrode the most', (r) => r.forced],
  ['Softest heart', (r) => r.lean[0]], ['Coldest head', (r) => -r.lean[0]], ['Boldest', (r) => r.lean[1]], ['Most careful', (r) => -r.lean[1]],
  ['Most honest', (r) => r.lean[2]], ['Best liar', (r) => -r.lean[2]], ['Most trusting', (r) => r.lean[3]], ['Most suspicious', (r) => -r.lean[3]],
];
const FEW = 3; // fewer votes than this, and anything we said would be made up
const bare = (s) => String(s).replace(/^["“]([^"“”]*)["”]$/, '$1').replace(/[.]$/, '');
const quote = (s) => `“${bare(s)}”`;

// people: [{ who, name }], who being whatever was given to the book. speak(character, line) dresses one of the cast's lines for the screen.
export function read(book, people, data, { speak }) {
  const asks = book.asks();
  const rows = people.map(({ who, name }) => {
    const mine = book.asks(who), votes = mine.map((p) => ({ p, v: p.by.get(who) }));
    const only = votes.filter(({ p, v }) => p.by.size > 2 && [...p.by.values()].filter((x) => x.o === v.o).length === 1);
    const hands = book.mine(who, 'hands');
    return { who, name, votes, only, n: votes.length, lean: book.lean(who), ms: mean(votes.map(({ v }) => v.ms)), turns: votes.reduce((n, { v }) => n + v.turns, 0), lone: only.length, won: votes.filter(({ p, v }) => p.picked === v.o).length, way: votes.length ? votes.filter(({ p, v }) => p.picked === v.o).length / votes.length : 0, ties: mine.filter((p) => p.breaker === who).length, hands: hands.length ? mean(hands) : null, found: new Set(book.mine(who, 'found')).size, forced: book.mine(who, 'forced').length };
  });
  const known = rows.filter((r) => r.n >= FEW), group = known.length > 1;
  // Among friends who mostly agree, it is the differences that make a character. But nobody is called a liar for being only a little less honest.
  const mid = [0, 1, 2, 3].map((i) => mean(known.map((r) => r.lean[i])));
  for (const r of known) r.self = r.lean.map((x, i) => x + (group ? 0.6 * (x - mid[i]) : 0));
  const fits = (r, pair) => { const [p, q] = pair.split(' ').map((w) => POLES[w]); return p[1] * r.self[p[0]] + q[1] * r.self[q[0]] - 0.45 * [p, q].filter(([i, s]) => s * r.lean[i] < -0.2).length; };
  const cards = deal(known, PAIRS, fits, 9);
  const cast = Object.keys(data.cast), kin = deal(known, cast, (r, w) => like(r.self, point(data.cast[w].is)), 0.35);
  // every award goes to one person, and only to somebody who earned it
  const prizes = new Map(), pool = group ? AWARDS.map(([t, f]) => [t, vary(known.map(f))]).filter(([, z]) => z.every(Number.isFinite)) : [];
  for (const [t, i] of pool.flatMap(([t, z]) => z.map((n, i) => [t, i, n])).filter(([, , n]) => n > 0.3).sort((a, b) => b[2] - a[2])) if (!prizes.has(known[i]) && ![...prizes.values()].includes(t)) prizes.set(known[i], t);
  const said = {};
  const agree = (a, b) => { const both = asks.filter((p) => p.by.has(a.who) && p.by.has(b.who)); return { of: both.length, n: both.filter((p) => p.by.get(a.who).o === p.by.get(b.who).o).length }; };

  const pages = rows.map((r) => {
    if (!known.includes(r)) return { who: r.who, name: r.name, title: data.words.late[0], line: data.words.late[1], few: true };
    const pair = cards.get(r), [title, line] = data.cards[pair], who = kin.get(r), c = data.cast[who];
    const poles = pair.split(' ').map((w) => POLES[w]), want = [0, 1, 2, 3].map((i) => poles.find((p) => p[0] === i)?.[1] || 0);
    // the answer that gives them away: it says most about who they turned out to be, and more if nobody else said it
    const told = [...r.votes].sort((a, b) => tell(b) - tell(a))[0];
    function tell({ p, v }) { return dot(against(p.open, p.tags[v.o]), want) + (r.only.some((x) => x.p === p) ? 0.5 : 0) + (p.picked !== v.o ? 0.2 : 0); }
    const says = c.says[(said[who] = (said[who] ?? -1) + 1) % c.says.length];
    return {
      who: r.who, name: r.name, pair, title, line, award: prizes.get(r) || '',
      scales: SCALES.map((s, i) => ({ a: s.la, b: s.lb, at: Math.round(100 * Math.tanh(r.lean[i] / 2)) / 100 })), // 1: all a, -1: all b
      like: { who, ...speak(who, says) },
      moment: { ask: told.p.q, said: bare(told.p.labels[told.v.o]), only: r.only.some((x) => x.p === told.p), lost: told.p.picked !== told.v.o },
      facts: facts(r),
    };
  });

  function facts(r) {
    const l = [], add = (worth, n, t) => l.push({ worth, n: String(n), t }), far = (f) => (group ? Math.abs(vary(known.map(f))[known.indexOf(r)]) : 0.5);
    const slow = [...r.votes].sort((a, b) => b.v.ms - a.v.ms)[0], fast = [...r.votes].sort((a, b) => a.v.ms - b.v.ms)[0];
    if (slow.v.ms > 5000) add(1 + far((x) => x.ms), secs(slow.v.ms), `Your longest think: ${quote(slow.p.q)}`);
    if (fast.v.ms < 6000 && fast !== slow) add(0.8 + far((x) => x.ms), secs(fast.v.ms), `Your quickest answer: ${quote(fast.p.labels[fast.v.o])}`);
    if (r.turns) add(1 + 0.3 * r.turns + far((x) => x.turns), r.turns, `${time(r.turns)} you changed your answer before the vote closed`);
    if (r.lone) add(1.6 + 0.3 * r.lone, r.lone, `${time(r.lone)} you stood alone. Nobody else said ${quote(r.only.at(-1).p.labels[r.only.at(-1).v.o])}`);
    if (group) add(1 + far((x) => x.way), `${r.won}/${r.n}`, 'Votes that went your way');
    if (r.ties) add(1.7, r.ties, `${r.ties === 1 ? 'Tie' : 'Ties'} you broke with ${data.words.tie}`);
    if (r.hands !== null) add(1 + far((x) => x.hands ?? 0), `${Math.round(100 * r.hands)}%`, 'How well your hands did when it counted');
    if (r.forced) add(1.8, r.forced, `${time(r.forced)} you overrode everybody else`);
    if (r.found) add(1.2, r.found, r.found === 1 ? 'Clue you found yourself' : 'Clues you found yourself');
    if (known.length > 2) {
      const pals = known.filter((x) => x !== r).map((x) => ({ x, ...agree(r, x) })).filter((x) => x.of >= FEW).sort((a, b) => b.n / b.of - a.n / a.of);
      if (pals.length > 1) (add(1.9, `${pals[0].n}/${pals[0].of}`, `Agreed most with ${pals[0].x.name}`), add(1.8, `${pals.at(-1).n}/${pals.at(-1).of}`, `Agreed least with ${pals.at(-1).x.name}`));
    }
    return l.sort((a, b) => b.worth - a.worth).slice(0, 4).map(({ n, t }) => ({ n, t }));
  }
  if (!group) return { pages, group: null };
  const all = book.lean(), pair = PAIRS.filter((p) => ![...cards.values()].includes(p)).reduce((a, b) => (fitAll(b) > fitAll(a) ? b : a));
  function fitAll(p) { return dot(point(p), all); }
  const notes = [], count = (p) => p.labels.map((t, o) => ({ t, n: [...p.by.values()].filter((v) => v.o === o).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  const split = asks.filter((p) => p.by.size > 1).map((p) => ({ p, c: count(p) })).filter((x) => x.c.length > 1).sort((a, b) => a.c[0].n / a.p.by.size - b.c[0].n / b.p.by.size)[0];
  const one = asks.filter((p) => p.by.size === rows.length && count(p).length === 1).length;
  if (split) notes.push({ n: split.c.map((x) => x.n).join('–'), t: `Your biggest fight: ${quote(split.p.q)}` });
  notes.push({ n: `${one}/${asks.length}`, t: 'Questions where everybody agreed' });
  const two = known.flatMap((a, i) => known.slice(i + 1).map((b) => ({ a, b, ...agree(a, b) }))).filter((x) => x.of >= FEW).sort((x, y) => y.n / y.of - x.n / x.of);
  if (two.length > 1) {
    const [x, y] = [two[0], two.at(-1)];
    notes.push({ n: `${x.n}/${x.of}`, t: `${x.a.name} and ${x.b.name}: ${x.n / x.of > 0.65 ? 'two bodies, one vote' : 'the closest thing here to a team'}` }, { n: `${y.n}/${y.of}`, t: `${y.a.name} and ${y.b.name}: ${y.n / y.of < 0.5 ? 'never seat them together' : 'as near as this crew gets to a feud'}` });
  }
  return { pages, group: { title: data.cards[pair][0], line: data.cards[pair][1], notes } };
}

// ---------- showing it: the ending is page 0, then a page for each person, then everybody together ----------
export class Album {
  constructor({ pages, group }, voice) { // voice(line): how long the character takes to say it
    Object.assign(this, { cards: pages, group, page: 0, voice });
  }
  get last() {
    return this.cards.length + (this.group ? 1 : 0);
  }
  turn(d) {
    const to = this.page + d;
    if (!Number.isInteger(d) || Math.abs(d) !== 1 || to < 0 || to > this.last) return false;
    this.page = to;
    return true;
  }
  // How long a page stays up by itself. The last one stays, and so does the ending once somebody has looked past it.
  time(waiting) {
    const { page } = this, c = this.cards[page - 1];
    if (!page) return waiting && !this.seen ? 60000 : 0;
    this.seen = true;
    return c && page < this.last ? 13000 + (c.like ? this.voice?.(c.like) || 4000 : 0) : 0;
  }
  forget(who) {
    const i = this.cards.findIndex((c) => c.who === who);
    if (i < 0) return;
    this.cards.splice(i, 1);
    if (this.page > i + 1 || this.page > this.last) this.page--;
  }
  // who is a phone's person; without one this is the big screen, which sees the page that is open. A phone gets its own card once the room has.
  see(who, people) {
    const strip = ({ who: w, ...c }) => ({ ...c, seat: people.indexOf(w) }), { page, last } = this, i = this.cards.findIndex((c) => c.who === who);
    const v = { page, last, count: this.cards.length };
    if (who) return { ...v, card: i >= 0 && page > i ? strip(this.cards[i]) : null };
    const c = this.cards[page - 1];
    return { ...v, card: c ? strip(c) : null, all: page > this.cards.length ? { ...this.group, cards: this.cards.map(strip) } : null };
  }
}
