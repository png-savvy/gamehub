'use strict';
// The story player. story/ supplies nodes; this walks them and keeps the score.
// Stages: lobby > title > scene > choose > override > result > ... > action > actionDone > ... > ending.
// One TV (seat -1) and up to 12 phones. With no phone online the TV makes the choices and plays the action moments.
// Ties go to the captain, a role that passes to the next player each chapter.
const STORY = require('./story');

const { Book, Album, read } = require('./story/profile.mjs');
const { Overrides, MOST, COUNTER } = require('./story/override.mjs');
const CHARACTER = require('./story/character');

const CAP = 12;
const TIMERS = [20, 30, 0]; // seconds to choose; 0 waits for everyone
const PACES = [0.9, 1, 1.12];
const GAP = 620; // breath between lines
let timings = {};
try {
  timings = require('./public/voice/timing.json');
} catch {}

const { voiceKey } = require('./story/key');
const DIRECTION = require('./direction');
const at = STORY.at;
const clone = (o) => JSON.parse(JSON.stringify(o));
const meters = (s) => ({ hours: s.hours, danger: s.danger, bond: { ...s.bond }, items: { ...s.items } });

class Party {
  constructor(clock = Date.now, rand = Math.random) {
    this.clock = clock;
    this.rand = rand;
    this.people = [];
    this.stage = 'lobby';
    this.seq = 0;
    this.settings = { timer: 0, pace: 1, overrides: 1 };
    this.deadline = 0;
    this.cur = {};
    this.paused = null;
    this.s = null;
    this.log = [];
    this.tv = {}; // whoever plays without a phone
    this.book = new Book();
    this.album = null;
    this.overrides = new Overrides();
  }

  // ---------- people ----------
  join(name) {
    if (this.people.length >= CAP) return -1;
    this.people.push({ name, online: true, votes: 0, agree: 0, late: !['lobby', 'ending'].includes(this.stage) });
    if (this.stage === 'choose') this.cur.voters.push(this.people.length - 1);
    return this.people.length - 1;
  }
  remove(seat) {
    const [gone] = this.people.splice(seat, 1);
    this.album?.forget(gone);
    const shift = (i) => (i > seat ? i - 1 : i);
    for (const k of ['votes', 'results']) {
      if (!this.cur[k]) continue;
      const next = new Map();
      for (const [i, v] of this.cur[k]) if (i !== seat) next.set(shift(i), v);
      this.cur[k] = next;
    }
    if (this.cur.captain >= 0) this.cur.captain = this.cur.captain === seat ? -1 : shift(this.cur.captain);
    if (this.cur.voters) this.cur.voters = this.cur.voters.filter((i) => i !== seat).map(shift);
  }
  // Somebody who came in the middle is told what happened last, until the first vote they were part of.
  missed(me) {
    const p = this.people[me];
    return p?.late && !p.votes ? this.log.map((l) => at(l.after, this.s)).filter(Boolean).slice(-5) : undefined;
  }
  online() {
    return this.people.map((p, i) => (p.online ? i : -1)).filter((i) => i >= 0);
  }
  solo() {
    return !this.online().length;
  }
  voters() {
    return this.solo() ? [-1] : this.online();
  }
  captain() {
    const on = this.online();
    return on.length ? on[Math.max(0, this.s?.ch || 0) % on.length] : -1;
  }
  // Somebody left: nobody should wait for their override.
  presence() {
    if (this.stage === 'override') this.checkOverride();
  }

  // ---------- flow ----------
  setStage(stage, cur, ms) {
    this.stage = stage;
    this.cur = cur;
    this.seq++;
    this.deadline = ms ? this.clock() + ms : 0;
    this.paused = null;
  }
  ms(n) {
    return Math.round(n / PACES[this.settings.pace]);
  }
  start() {
    this.s = Object.assign(STORY.initial(), { node: null, ch: -1, seen: {}, searched: {} });
    this.log = [];
    this.book = new Book();
    this.album = null;
    this.overrides = new Overrides(this.settings.overrides);
    for (const p of this.people) Object.assign(p, { votes: 0, agree: 0, late: false });
    this.go(STORY.start);
  }
  go(id) {
    const node = STORY.nodes[id];
    if (!node) throw new Error('Missing story node: ' + id);
    if (node.ch !== this.s.ch) return this.beginChapter(node.ch, id);
    this.enter(id);
  }
  beginChapter(ch, id) {
    this.s.ch = ch;
    const c = STORY.chapters[ch];
    this.s.hours -= c.cost;
    const node = STORY.nodes[id];
    this.setStage('title', { ch, title: c.title, when: c.when, where: c.where, goal: c.goal, id, amb: at(node.amb, this.s), shot: DIRECTION.first(id) || at(node.shot, this.s), alt: at(node.shot, this.s) }, this.ms(6200));
  }
  enter(id) {
    const node = STORY.nodes[id],
      s = this.s;
    s.node = id;
    s.seen[id] = 1;
    if (node.fx) node.fx(s);
    this.after = () => this.afterRead(node);
    this.show(STORY.lines(node.lines, s, node.shot), node);
  }
  lineTime(line) {
    const pause = /[?!]$|\.\.\.$/.test(line.text) ? GAP + 260 : GAP;
    const voiced = timings[line.clip];
    return this.ms((voiced || 1300 + 58 * line.text.length) + pause);
  }
  show(lines, node) {
    const shot = at(node.shot, this.s),
      amb = at(node.amb, this.s);
    if (!lines.length) {
      this.lastShot = shot;
      this.lastAlt = null;
      this.lastAmb = amb;
      return this.after();
    }
    for (const l of lines) l.clip = voiceKey(l);
    this.setStage('scene', { lines, i: 0, amb, skips: new Set() }, this.lineTime(lines[0]));
    this.lastAmb = amb;
  }
  nextLine() {
    const c = this.cur;
    if (++c.i >= c.lines.length) return this.after();
    this.seq++;
    this.deadline = this.clock() + this.lineTime(c.lines[c.i]);
  }
  afterRead(node) {
    const last = this.stage === 'scene' ? this.cur.lines[this.cur.lines.length - 1] : null;
    this.lastShot = last ? last.shot : at(node.shot, this.s);
    this.lastAlt = last ? last.alt || null : null;
    // a choice or action shows the scene's establishing shot, which frames the dilemma
    const est = (node.choice || node.action || node.search) && DIRECTION.establish(node.id);
    if (est) (this.lastAlt = this.lastAlt || this.lastShot), (this.lastShot = est);
    if (node.end) return this.finish();
    if (node.search) return this.openSearch(node);
    if (node.choice) return this.openChoice(node, node.choice.options.filter((o) => !o.if || o.if(this.s)));
    if (node.action) return this.openAction(node);
    this.go(at(node.next, this.s));
  }

  // ---------- choices ----------
  openChoice(node, options, search) {
    if (!options.length) throw new Error('No options at ' + node.id);
    const limit = TIMERS[this.settings.timer] * 1000;
    this.overrides.open();
    const ask = search ? node.search.ask : at(node.choice.ask, this.s);
    this.setStage(
      'choose',
      {
        node: node.id,
        ask,
        map: !!node.choice?.map,
        options,
        labels: options.map((o) => at(o.t, this.s)),
        votes: new Map(),
        search,
        voters: this.voters(),
        captain: this.captain(),
        limit,
        shot: this.lastShot,
        alt: this.lastAlt,
        amb: this.lastAmb,
      },
      limit,
    );
    // a search is one list of places, plus walking away; anything else is the answers as they are written
    const spots = search && node.search.spots.map((sp) => sp.id), tags = CHARACTER.tags[node.id];
    const tag = (o) => (search ? tags[o.leave ? spots.length : spots.indexOf(o.spot)] : tags[node.choice.options.indexOf(o)]);
    this.book.ask(node.id + (search ? search.left : ''), ask, this.cur.labels, options.map(tag), null, this.clock());
  }
  openSearch(node) {
    const done = (this.s.searched[node.id] ||= []);
    const left = node.search.picks - done.length;
    const spots = node.search.spots.filter((sp) => !done.includes(sp.id) && (!sp.if || sp.if(this.s)));
    if (left <= 0 || !spots.length) return this.go(at(node.search.then, this.s));
    const options = spots.map((sp) => ({ t: sp.t, spot: sp.id }));
    options.push({ t: node.search.leave, leave: true, silent: true });
    this.openChoice(node, options, { left, total: node.search.picks });
  }
  vote(seat, o) {
    const c = this.cur;
    if (this.paused || this.stage !== 'choose' || !Number.isInteger(o) || !c.options[o]) return false;
    if (seat < 0 && !this.solo()) return false;
    if (seat >= 0 && !c.voters.includes(seat)) c.voters.push(seat);
    c.votes.set(seat, o);
    this.book.hand(this.who(seat), o, this.clock());
    const solo = this.solo();
    if (c.voters.every((v) => c.votes.has(v) || (v < 0 ? !solo : !this.people[v]?.online))) {
      const soon = this.clock() + 1100;
      if (!this.deadline || this.deadline > soon) this.deadline = soon;
    }
    return true;
  }
  resolveChoice() {
    const c = this.cur, votes = [...c.votes];
    let o, breaker = null;
    if (!votes.length) {
      const quiet = c.options.findIndex((x) => x.silent);
      o = quiet >= 0 ? quiet : Math.floor(this.rand() * c.options.length);
    } else {
      const count = new Map();
      for (const [, v] of votes) count.set(v, (count.get(v) || 0) + 1);
      const top = Math.max(...count.values());
      const tied = [...count.keys()].filter((k) => count.get(k) === top);
      const cap = c.votes.get(c.captain);
      if (tied.length > 1 && tied.includes(cap)) breaker = this.who(c.captain);
      o = breaker ? cap : tied[Math.floor(this.rand() * tied.length)];
    }
    const tally = c.options.map((_, i) => votes.filter(([, v]) => v === i).length);
    this.settleChoice({ picked: o, breaker, tally, tie: votes.length > 1 && tally.filter((n) => n === tally[o]).length > 1, silent: !votes.length });
  }
  settleChoice({ picked: o, breaker, tally, tie, silent, forced = '' }) {
    const c = this.cur,
      s = this.s,
      node = STORY.nodes[c.node],
      option = c.options[o];
    this.book.settle(o, breaker);
    for (const [seat, v] of c.votes) {
      const p = this.people[seat];
      if (!p) continue;
      p.votes++;
      if (v === o) p.agree++;
    }
    const before = meters(s);
    let note = null;
    if (c.search) {
      if (option.spot) {
        const sp = node.search.spots.find((x) => x.id === option.spot);
        s.searched[node.id].push(sp.id);
        if (sp.fx) sp.fx(s);
      }
    } else {
      if (option.fx) option.fx(s);
      note = at(option.note, s) || null;
      this.log.push({ ch: s.ch, ask: c.ask, picked: c.labels[o], after: (st) => at(option.after, st) });
    }
    this.setStage(
      'result',
      {
        ask: c.ask,
        labels: c.labels,
        picked: o,
        tally,
        tie,
        forced,
        note,
        delta: this.delta(before, meters(s)),
        silent,
        search: !!c.search,
        shot: c.shot,
        alt: c.alt,
        amb: c.amb,
      },
      this.ms(c.search ? 900 : note ? 3000 : 1800),
    );
    this.after = () => {
      if (option.spot) {
        const sp = node.search.spots.find((x) => x.id === option.spot);
        this.after = () => this.openSearch(node);
        return this.show(STORY.lines(sp.lines, s, this.lastShot), { shot: this.lastShot, amb: c.amb });
      }
      if (option.leave) return this.go(at(node.search.then, s));
      this.go(at(option.to, s));
    };
  }
  delta(a, b) {
    const d = [];
    if (b.hours !== a.hours) d.push({ k: 'hours', n: b.hours - a.hours });
    if (b.danger !== a.danger) d.push({ k: 'danger', n: b.danger - a.danger });
    for (const who of Object.keys(b.bond)) if (b.bond[who] !== a.bond[who]) d.push({ k: 'bond', who, n: b.bond[who] - a.bond[who] });
    for (const it of new Set([...Object.keys(a.items), ...Object.keys(b.items)]))
      if (!!a.items[it] !== !!b.items[it]) d.push({ k: 'item', it, n: b.items[it] ? 1 : -1 });
    return d;
  }

  // ---------- overrides (story/override.mjs): one person forces an answer, and somebody else may override that ----------
  here() {
    return this.online().map((i) => this.people[i]);
  }
  force(seat, o) {
    const c = this.cur, who = this.people[seat], open = this.stage === 'choose';
    if (this.paused || !(open || this.stage === 'override') || !Number.isInteger(o) || !c.options[o] || (!open && o === c.picked)) return false;
    const forced = this.overrides.force(who, this.here(), (w) => w.name);
    if (!forced) return false;
    if (open) (c.votes.set(seat, o), this.book.hand(who, o, this.clock()));
    this.book.forced(who);
    const v = { picked: o, tally: c.options.map((_, i) => [...c.votes.values()].filter((x) => x === i).length), tie: false, breaker: null, silent: false, forced };
    if (!this.overrides.able(this.here()).length) return (this.settleChoice(v), true);
    const limit = this.ms(COUNTER);
    this.setStage('override', { ...c, ...v, limit }, limit);
    return true;
  }
  fine(seat) {
    if (this.paused || this.stage !== 'override' || !this.overrides.fine(this.people[seat], this.here())) return false;
    this.checkOverride();
    return true;
  }
  checkOverride() {
    if (!this.paused && !this.overrides.able(this.here()).length) this.settleChoice(this.cur);
  }

  // ---------- action moments: no warning ----------
  openAction(node) {
    const a = node.action;
    this.setStage(
      'action',
      {
        node: node.id,
        kind: a.kind,
        label: a.label,
        ms: a.ms,
        need: at(a.need, this.s),
        stakes: a.stakes,
        results: new Map(),
        voters: this.voters(),
        shot: this.lastShot,
        alt: this.lastAlt,
        amb: this.lastAmb,
        seed: Math.floor(this.rand() * 1e6),
      },
      a.ms + 1400,
    );
  }
  act(seat, score) {
    const c = this.cur;
    if (this.stage !== 'action' || c.results.has(seat) || typeof score !== 'number' || !(score >= 0 && score <= 1)) return false;
    if (!c.voters.includes(seat)) return false;
    c.results.set(seat, score);
    if (c.voters.every((v) => c.results.has(v) || (v >= 0 && !this.people[v]?.online))) this.deadline = this.clock() + 300;
    return true;
  }
  resolveAction() {
    const c = this.cur,
      s = this.s,
      a = STORY.nodes[c.node].action;
    const there = c.voters.filter((v) => v < 0 || this.people[v]?.online || c.results.has(v));
    const scores = there.map((v) => c.results.get(v) ?? (c.kind === 'still' ? 1 : 0));
    this.book.hands(there.map((v, i) => [this.who(v), Math.min(1, scores[i] / c.need)]));
    const score = scores.length ? scores.reduce((x, y) => x + y, 0) / scores.length : 0;
    const ok = score >= c.need;
    const before = meters(s);
    if (ok && a.okFx) a.okFx(s);
    if (!ok && a.failFx) a.failFx(s);
    if (a.after) this.log.push({ ch: s.ch, ask: a.label, picked: ok ? 'Made it' : 'Failed', action: true, after: (st) => at(a.after, st) });
    this.setStage(
      'actionDone',
      { ok, score, label: c.label, note: at(ok ? a.okNote : a.failNote, s), delta: this.delta(before, meters(s)), shot: c.shot, alt: c.alt, amb: c.amb },
      this.ms(2400),
    );
    this.after = () => this.go(ok ? a.ok : a.fail);
  }

  // ---------- the end ----------
  finish() {
    const e = STORY.ending(this.s, this.log);
    const lines = e.epilogue.map((text) => ({ who: e.who, text, radio: e.who === 'LUZ', thought: false }));
    for (const l of lines) (l.clip = voiceKey(l)), (l.shot = DIRECTION.forKey(l.clip)?.shot || e.shot), (l.alt = e.shot);
    this.setStage(
      'ending',
      Object.assign(e, {
        lines,
        decisions: this.log.map((d) => ({ ch: d.ch, ask: d.ask, picked: d.picked, action: !!d.action })),
        people: this.people.map((p) => ({ name: p.name, agree: p.votes ? Math.round((100 * p.agree) / p.votes) : 0 })),
        seenNodes: Object.keys(this.s.seen),
      }),
      0,
    );
    this.portraits();
  }
  // ---------- who everybody was (story/profile.mjs) ----------
  who(seat) {
    return seat < 0 ? this.tv : this.people[seat];
  }
  portraits() {
    const phones = this.people.some((who) => this.book.asks(who).length);
    const people = phones ? this.people.map((who) => ({ who, name: who.name })) : [{ who: this.tv, name: 'You' }];
    const speak = (who, text) => ({ name: STORY.cast[who].name, color: STORY.cast[who].color, text, clip: voiceKey({ who, text }) });
    this.album = new Album(read(this.book, people, CHARACTER, { speak }), (l) => timings[l.clip]);
    this.hold();
  }
  hold() {
    const ms = this.album.time(!this.solo());
    this.deadline = ms ? this.clock() + ms : 0;
  }
  turn(d) {
    if (this.stage !== 'ending' || !this.album?.turn(d)) return false;
    this.seq++;
    this.hold();
    return true;
  }


  advance() {
    if (this.paused) return false;
    if (this.stage === 'ending') return this.turn(1);
    if (this.stage === 'scene') this.nextLine();
    else if (this.stage === 'title') this.enter(this.cur.id);
    else if (this.stage === 'result' || this.stage === 'actionDone') this.after();
    else if (this.stage === 'choose' && !this.cur.limit && this.cur.votes.size) this.resolveChoice();
    else return false;
    return true;
  }
  skip(seat) {
    if (this.paused || this.stage !== 'scene') return false;
    this.cur.skips.add(seat);
    if (this.online().every((i) => this.cur.skips.has(i))) this.nextLine();
    return true;
  }
  pause() {
    if (this.paused) {
      if (this.paused.left) this.deadline = this.clock() + this.paused.left;
      this.book.wait(this.clock() - this.paused.at);
      this.paused = null;
    } else if (!['lobby', 'ending', 'action'].includes(this.stage)) {
      this.paused = { left: this.deadline ? Math.max(800, this.deadline - this.clock()) : 0, at: this.clock() };
      this.deadline = 0;
    } else return false;
    this.seq++;
    return true;
  }
  tick() {
    if (!this.deadline || this.clock() < this.deadline) return false;
    this.deadline = 0;
    if (this.stage === 'scene') this.nextLine();
    else if (this.stage === 'title') this.enter(this.cur.id);
    else if (this.stage === 'choose') this.resolveChoice();
    else if (this.stage === 'override') this.settleChoice(this.cur);
    else if (this.stage === 'result' || this.stage === 'actionDone') this.after();
    else if (this.stage === 'action') this.resolveAction();
    else if (this.stage === 'ending') this.turn(1);
    return true;
  }

  // ---------- what each screen sees ----------
  hud() {
    const s = this.s;
    if (!s) return null;
    return { hours: s.hours, danger: s.danger, bond: s.bond, items: Object.keys(s.items).filter((k) => s.items[k]), ch: s.ch, goal: STORY.chapters[s.ch]?.goal };
  }
  view(me) {
    const c = this.cur;
    const base = {
      stage: this.stage,
      node: this.s?.node || null,
      seq: this.seq,
      me,
      cap: CAP,
      solo: this.solo(),
      paused: !!this.paused,
      left: this.paused ? this.paused.left : this.deadline ? Math.max(0, this.deadline - this.clock()) : 0,
      settings: this.settings,
      people: this.people.map((p) => ({ name: p.name, online: p.online, overrides: this.overrides.left(p) })),
      captain: this.stage === 'lobby' ? -1 : c.captain ?? this.captain(), // whoever it was when the question was asked
      missed: this.missed(me),
      hud: this.stage === 'lobby' ? null : this.hud(),
      endingCount: STORY.endings.length,
      chapters: STORY.chapters.map((x) => x.title),
    };
    let d = {};
    if (this.stage === 'title') d = { ch: c.ch, title: c.title, when: c.when, where: c.where, goal: c.goal, amb: c.amb, shot: c.shot, alt: c.alt };
    else if (this.stage === 'scene') {
      const l = c.lines[c.i];
      const dir = DIRECTION.forKey ? DIRECTION.forKey(l.clip) : null;
      const peers = [...new Set(c.lines.map((x) => x.who).filter(Boolean))];
      d = {
        line: { ...l, emotion: dir?.voice?.emotion || '' },
        peers,
        i: c.i,
        count: c.lines.length,
        shot: l.shot,
        alt: l.alt,
        amb: c.amb,
        next: c.lines[c.i + 1]?.clip,
        duration: this.lineTime(l),
        skipped: c.skips.has(me),
        skips: c.skips.size,
      };
    } else if (this.stage === 'choose') {
      d = {
        ask: c.ask,
        map: c.map,
        options: c.labels,
        can: this.overrides.can(this.people[me], this.here()),
        mine: c.votes.has(me) ? c.votes.get(me) : -1,
        votes: [...c.votes.entries()].map(([seat, o]) => ({ seat, o })),
        voted: c.votes.size,
        of: c.voters.filter((v) => v < 0 || this.people[v]?.online).length,
        search: c.search,
        voting: me >= 0 || this.solo(),
        limit: c.limit,
        shot: c.shot,
        alt: c.alt,
        amb: c.amb,
      };
    } else if (this.stage === 'override') {
      const o = this.overrides, able = o.able(this.here());
      d = { ask: c.ask, options: c.labels, picked: c.picked, forced: c.forced, limit: c.limit, votes: [...c.votes].map(([seat, o]) => ({ seat, o })), by: this.people.indexOf(o.by), can: able.includes(this.people[me]), able: able.map((p) => this.people.indexOf(p)), shot: c.shot, alt: c.alt, amb: c.amb };
    } else if (this.stage === 'result')
      d = { ask: c.ask, options: c.labels, picked: c.picked, tally: c.tally, tie: c.tie, forced: c.forced, note: c.note, delta: c.delta, silent: c.silent, search: c.search, shot: c.shot, alt: c.alt, amb: c.amb };
    else if (this.stage === 'action')
      d = { kind: c.kind, label: c.label, ms: c.ms, need: c.need, stakes: c.stakes, seed: c.seed, mine: c.voters.includes(me), done: c.results.has(me), count: c.results.size, of: c.voters.length, shot: c.shot, alt: c.alt, amb: c.amb };
    else if (this.stage === 'actionDone') d = { ok: c.ok, label: c.label, note: c.note, delta: c.delta, shot: c.shot, alt: c.alt, amb: c.amb };
    else if (this.stage === 'ending') d = { ...c, album: this.album?.see(me < 0 ? null : this.people[me], this.people) };
    return Object.assign(base, d);
  }
}

module.exports = { Party, voiceKey, CAP, TIMERS, PACES, MOST, timings };
