'use strict';
// Plays the story: walks the nodes, stages each line, counts votes. One TV (seat -1) and up to 12 phones.
// Stages: lobby > title > beat > scene > choose > override > result | action > actionDone > ... > end.
// An ending plays its reel (wordless shots, each a beat) before the end stage puts its title over the last of them.
// With no phone online the TV itself votes and plays the action moments. Ties go to whoever holds the lantern,
// which passes to the next player with every plan.
const STORY = require('./story');
const { voiceKey } = require('./story/key');
const { at } = STORY;

const { Book, Album, read } = require('./story/profile.mjs');
const { Overrides, MOST, COUNTER } = require('./story/override.mjs');
const CHARACTER = require('./story/character');

const CAP = 12;
const TIMERS = [45, 25, 0]; // seconds to choose; 0 waits for everyone
const PACES = [0.9, 1, 1.12];
const GAP = 560;
let timings = {};
try {
  timings = require('./public/voice/timing.json');
} catch {}

class Party {
  constructor(clock = Date.now, rand = Math.random) {
    Object.assign(this, { clock, rand, people: [], stage: 'lobby', seq: 0, settings: { timer: 0, pace: 1, overrides: 1 }, deadline: 0, cur: {}, paused: null, s: null, log: [], scene: null, tv: {}, book: new Book(), album: null, overrides: new Overrides() });
  }

  // ---------- people ----------
  join(name) {
    if (this.people.length >= CAP) return -1;
    this.people.push({ name, online: true, votes: 0, agree: 0, late: !['lobby', 'end'].includes(this.stage) });
    return this.people.length - 1;
  }
  remove(seat) {
    const [gone] = this.people.splice(seat, 1);
    this.album?.forget(gone);
    const shift = (i) => (i > seat ? i - 1 : i);
    for (const k of ['votes', 'results', 'live']) {
      if (this.cur[k]) this.cur[k] = new Map([...this.cur[k]].filter(([i]) => i !== seat).map(([i, v]) => [shift(i), v]));
    }
    if (this.cur.skips) this.cur.skips = new Set([...this.cur.skips].filter((i) => i !== seat).map(shift));
    if (this.cur.lantern >= 0) this.cur.lantern = this.cur.lantern === seat ? -1 : shift(this.cur.lantern);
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
  waiting(done) {
    return this.voters().some((i) => !done(i));
  }
  lantern() {
    const on = this.online();
    return on.length ? on[Math.max(0, this.s?.n || 0) % on.length] : -1;
  }
  // Somebody left or came back mid-question: nobody should wait for a phone that is gone.
  presence() {
    if (this.stage === 'choose' && this.cur.votes.size) this.hurryVote();
    else if (this.stage === 'override') this.checkOverride();
    else if (this.stage === 'action') this.checkAction();
    else if (this.stage === 'scene' && this.cur.skips.size) this.checkSkip();
  }

  // ---------- flow ----------
  setStage(stage, cur, ms) {
    Object.assign(this, { stage, cur, deadline: ms ? this.clock() + ms : 0, paused: null });
    this.seq++;
  }
  ms(n) {
    return Math.round(n / PACES[this.settings.pace]);
  }
  start() {
    this.s = Object.assign(STORY.initial(), { node: null, met: {} });
    this.log = [];
    this.book = new Book();
    this.album = null;
    this.overrides = new Overrides(this.settings.overrides);
    this.scene = { set: 'platform', amb: 'station', env: {}, on: {}, cam: 'wide' };
    for (const p of this.people) Object.assign(p, { votes: 0, agree: 0, late: false });
    this.setStage('title', { ...STORY.opening, id: STORY.start }, this.ms(9000));
  }
  go(id) {
    if (!STORY.nodes[id]) throw new Error('Missing story node: ' + id);
    this.enter(id);
  }
  enter(id) {
    const node = STORY.nodes[id],
      s = this.s;
    s.node = id;
    s.seen[id] = 1;
    if (node.time) s.time = node.time;
    node.do?.(s);
    this.stageUp(node);
    if (!node.beat) return this.read(node);
    this.play(node, node.beat);
    this.setStage('beat', {}, this.ms(node.beat.ms));
    this.after = () => ((this.scene.play = null), this.read(node));
  }
  // Something is acted out on the stage (public/stage/moves.js): a beat, or an action while the players do it.
  play(node, { play, ms }, phase = 'go') {
    this.scene.play = play ? { id: node.id, name: play, ms, phase } : null;
    this.scene.cam = 'wide';
  }
  read(node) {
    const s = this.s;
    this.after = () => this.afterRead(node);
    const lines = STORY.lines(node.lines, s);
    if (!lines.length) return this.after();
    for (const l of lines) l.clip = voiceKey(l.who, l.text);
    this.setStage('scene', { lines, i: 0, skips: new Set() });
    this.direct();
  }
  // The stage picture is kept here, so a TV that reloads mid-scene is handed the whole tableau.
  stageUp(node) {
    const sc = this.scene,
      on = at(node.on, this.s),
      env = at(node.env, this.s);
    if (node.set) sc.set = node.set;
    if (node.amb) sc.amb = node.amb;
    if (env) sc.env = env;
    if (on) ((sc.on = JSON.parse(JSON.stringify(on))), (sc.gesture = null));
    if (node.set) sc.cam = 'wide';
    sc.play = null;
  }
  direct() {
    const l = this.cur.lines[this.cur.i],
      d = l.d,
      sc = this.scene;
    if (d.cam) sc.cam = d.cam;
    // a gesture belongs to its line: once somebody has pointed or shown something, the next line lets the arm drop
    const past = sc.on[sc.gesture];
    if (past) past.pose = 'rest';
    sc.gesture = ['speak', 'point', 'show', 'plead'].includes(d.pose) ? l.who : null;
    // who somebody is stays under their name the first two times they speak
    const met = this.s.met;
    met[l.who] = (met[l.who] || 0) + 1;
    l.role = met[l.who] <= 2 ? STORY.cast[l.who].role : '';
    const me = sc.on[l.who];
    if (me) {
      if (d.mood) me.mood = d.mood;
      if (d.pose) me.pose = d.pose;
    }
    this.deadline = this.clock() + this.lineTime(l);
  }
  lineTime(l) {
    return this.ms((timings[l.clip] || 1200 + 58 * l.text.length) + GAP + (/[?!]$|\.\.\.$/.test(l.text) ? 240 : 0));
  }
  nextLine() {
    const c = this.cur;
    if (++c.i >= c.lines.length) return this.after();
    c.skips.clear();
    this.seq++;
    this.direct();
  }
  afterRead(node) {
    if (node.end) return this.reel(node, 0);
    if (node.choice) return this.openChoice(node);
    if (node.action) return this.openAction(node);
    this.go(at(node.next, this.s));
  }

  // The wordless shots of an ending, one after another. The last one stays up behind the title.
  reel(node, i) {
    const shot = node.reel[i];
    if (!shot) return this.finish(node.end);
    this.stageUp({ ...shot, env: shot.env || {} });
    this.scene.cam = shot.cam;
    if (shot.play) this.scene.play = { id: `${node.id}.${i}`, name: shot.play, ms: shot.ms, phase: 'go' };
    this.setStage('beat', { fx: shot.fx, last: true }, this.ms(shot.ms));
    this.after = () => this.reel(node, i + 1);
  }

  // ---------- choices ----------
  openChoice(node) {
    const s = this.s,
      options = node.choice.options.filter((o) => !o.if || o.if(s));
    const limit = TIMERS[this.settings.timer] * 1000;
    this.overrides.open();
    this.setStage(
      'choose',
      { ask: at(node.choice.ask, s), options, labels: options.map((o) => at(o.t, s)), no: options.map((o) => (o.no && o.no(s)) || ''), votes: new Map(), lantern: this.lantern(), limit },
      limit,
    );
    this.book.ask(node.id, this.cur.ask, this.cur.labels, options.map((o) => CHARACTER.tags[node.id][node.choice.options.indexOf(o)]), this.cur.no, this.clock());
  }
  vote(seat, o) {
    const c = this.cur;
    if (this.paused || this.stage !== 'choose' || !Number.isInteger(o) || !c.options[o] || c.no[o]) return false;
    if (seat < 0 && !this.solo()) return false;
    c.votes.set(seat, o);
    this.book.hand(this.who(seat), o, this.clock());
    this.hurryVote();
    return true;
  }
  hurryVote() {
    if (this.waiting((i) => this.cur.votes.has(i))) return;
    const soon = this.clock() + 1400;
    if (!this.deadline || this.deadline > soon) this.deadline = soon;
  }
  resolveChoice() {
    const c = this.cur,
      s = this.s;
    const votes = [...c.votes];
    const tally = c.options.map((_, i) => votes.filter(([, v]) => v === i).length);
    const top = Math.max(...tally);
    const tied = c.options.map((_, i) => i).filter((i) => tally[i] === top && !c.no[i]);
    const held = c.votes.get(c.lantern);
    const tie = votes.length > 0 && tied.length > 1;
    const o = tie && tied.includes(held) ? held : tied[Math.floor(this.rand() * tied.length)];
    this.settleChoice({ picked: o, tally, tie, byLantern: tie && tied.includes(held) ? c.lantern : -1, silent: !votes.length });
  }
  settleChoice({ picked: o, tally, tie, byLantern, silent, forced = '' }) {
    const c = this.cur,
      s = this.s,
      option = c.options[o];
    for (const [seat, v] of c.votes) {
      const p = this.people[seat];
      if (!p) continue;
      p.votes++;
      if (v === o) p.agree++;
    }
    const late = s.late;
    this.book.settle(o, byLantern >= 0 ? this.who(byLantern) : null);
    if (option.fx) option.fx(s);
    this.log.push({ picked: c.labels[o], after: at(option.after, s), to: at(option.to, s) });
    this.setStage(
      'result',
      { ask: c.ask, labels: c.labels, no: c.no, picked: o, tally, tie, byLantern, silent, forced, note: at(option.note, s), late: s.late - late, votes: c.votes },
      this.ms(4200),
    );
    this.after = () => this.go(at(option.to, s));
  }

  // ---------- overrides (story/override.mjs): one person forces an answer, and somebody else may override that ----------
  here() {
    return this.online().map((i) => this.people[i]);
  }
  force(seat, o) {
    const c = this.cur, who = this.people[seat], open = this.stage === 'choose';
    if (this.paused || !(open || this.stage === 'override') || !Number.isInteger(o) || !c.options[o] || c.no[o] || (!open && o === c.picked)) return false;
    const forced = this.overrides.force(who, this.here(), (w) => w.name);
    if (!forced) return false;
    if (open) (c.votes.set(seat, o), this.book.hand(who, o, this.clock()));
    this.book.forced(who);
    const v = { picked: o, tally: c.options.map((_, i) => [...c.votes.values()].filter((x) => x === i).length), tie: false, byLantern: -1, silent: false, forced };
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

  // ---------- action moments ----------
  openAction(node) {
    const a = node.action;
    this.play(node, a);
    this.setStage('action', { node: node.id, kind: a.kind, label: a.label, ms: a.ms, need: at(a.need, this.s), stakes: a.stakes, results: new Map(), live: new Map(), voters: this.voters() }, a.ms + 1500);
  }
  progress(seat, v) {
    if (this.stage !== 'action' || !(v >= 0 && v <= 1) || !this.cur.voters.includes(seat)) return false;
    this.cur.live.set(seat, v);
    if (this.score() >= this.cur.need) this.deadline = Math.min(this.deadline, this.clock() + 250); // the bar is full: they did it
    return true;
  }
  act(seat, score) {
    const c = this.cur;
    if (this.stage !== 'action' || c.results.has(seat) || !(score >= 0 && score <= 1) || !c.voters.includes(seat)) return false;
    c.results.set(seat, score);
    c.live.set(seat, score);
    this.checkAction();
    return true;
  }
  playing() {
    return this.cur.voters.filter((v) => v < 0 || this.people[v]?.online);
  }
  score() {
    const all = this.playing();
    return all.length ? all.reduce((n, v) => n + (this.cur.live.get(v) || 0), 0) / all.length : 0;
  }
  checkAction() {
    if (this.playing().every((v) => this.cur.results.has(v))) this.deadline = this.clock() + 250;
  }
  resolveAction() {
    const c = this.cur,
      s = this.s,
      a = STORY.nodes[c.node].action;
    const there = c.voters.filter((v) => c.results.has(v) || v < 0 || this.people[v]?.online);
    const scores = there.map((v) => c.results.get(v) ?? c.live.get(v) ?? 0);
    this.book.hands(there.map((v, i) => [this.who(v), Math.min(1, scores[i] / c.need)]));
    const score = scores.length ? scores.reduce((x, y) => x + y, 0) / scores.length : 0;
    const ok = score >= c.need;
    (ok ? a.okFx : a.failFx)?.(s);
    const led = this.log.at(-1);
    if (led?.to === c.node) led.after = at(a.after, s); // what came of it says it better than what they were about to do
    else this.log.push({ picked: a.label, after: at(a.after, s) });
    this.setStage('actionDone', { ok, label: a.label, note: at(ok ? a.okNote : a.failNote, s) }, this.ms(a.tail || 4600));
    this.play(STORY.nodes[c.node], a, ok ? 'ok' : 'fail');
    this.after = () => this.go(at(ok ? a.ok : a.fail, s));
  }

  finish(end) {
    this.setStage('end', { ...end, text: at(end.text, this.s), posters: STORY.posters, of: STORY.ENDINGS, fates: STORY.fates(this.s).map((x) => ({ ...x, name: STORY.cast[x.who].name, color: STORY.cast[x.who].color })), log: this.log.map((l) => ({ after: l.after })), agree: this.people.map((p) => ({ name: p.name, agree: p.votes ? Math.round((100 * p.agree) / p.votes) : 0 })) });
    this.portraits();
  }

  // ---------- who everybody was (story/profile.mjs) ----------
  who(seat) {
    return seat < 0 ? this.tv : this.people[seat];
  }
  portraits() {
    if (this.book.asks().length < 3) return void (this.album = null); // too short a night to say anything about anybody
    const phones = this.people.some((who) => this.book.asks(who).length);
    const people = phones ? this.people.map((who) => ({ who, name: who.name })) : [{ who: this.tv, name: 'You' }];
    const speak = (who, text) => ({ name: STORY.cast[who].name, color: STORY.cast[who].color, text, clip: voiceKey(who, text) });
    this.album = new Album(read(this.book, people, CHARACTER, { speak }), (l) => timings[l.clip]);
    this.hold();
  }
  hold() {
    const ms = this.album?.time(!this.solo());
    this.deadline = ms ? this.clock() + ms : 0;
  }
  turn(d) {
    if (this.stage !== 'end' || !this.album?.turn(d)) return false;
    this.seq++;
    this.hold();
    return true;
  }

  // ---------- controls ----------
  advance() {
    if (this.paused) return false;
    if (this.stage === 'end') return this.turn(1);
    if (this.stage === 'scene') this.nextLine();
    else if (this.stage === 'title') this.enter(this.cur.id);
    else if (this.stage === 'result' || this.stage === 'actionDone' || this.stage === 'beat') this.after();
    else if (this.stage === 'choose' && this.cur.votes.size) this.resolveChoice();
    else return false;
    return true;
  }
  skip(seat) {
    if (this.paused || this.stage !== 'scene') return false;
    this.cur.skips.add(seat);
    this.checkSkip();
    return true;
  }
  checkSkip() {
    const on = this.online();
    if (on.length && on.every((i) => this.cur.skips.has(i))) this.nextLine();
  }
  pause() {
    if (this.paused) {
      // a line that was interrupted is spoken again from its beginning
      const left = this.stage === 'scene' ? this.lineTime(this.cur.lines[this.cur.i]) : this.paused.left;
      if (left) this.deadline = this.clock() + left;
      this.book.wait(this.clock() - this.paused.at);
      this.paused = null;
    } else if (!['lobby', 'end', 'action'].includes(this.stage)) {
      this.paused = { left: this.deadline ? Math.max(800, this.deadline - this.clock()) : 0, at: this.clock() };
      this.deadline = 0;
    } else return false;
    this.seq++;
    return true;
  }
  tick() {
    if (!this.deadline || this.clock() < this.deadline) return false;
    this.deadline = 0;
    if (this.stage === 'choose') this.resolveChoice();
    else if (this.stage === 'override') this.settleChoice(this.cur);
    else if (this.stage === 'action') this.resolveAction();
    else this.advance();
    return true;
  }

  // ---------- what each screen sees ----------
  view(me) {
    const c = this.cur,
      s = this.s,
      tv = me < 0;
    const v = {
      stage: this.stage,
      seq: this.seq,
      me,
      cap: CAP,
      solo: this.stage === 'action' ? c.voters.includes(-1) : this.solo(), // a phone that joins now does not take the test out of the big screen's hands
      paused: !!this.paused,
      left: this.paused ? this.paused.left : this.deadline ? Math.max(0, this.deadline - this.clock()) : 0,
      settings: this.settings,
      people: this.people.map((p) => ({ name: p.name, online: p.online, overrides: this.overrides.left(p) })),
      lantern: this.stage === 'lobby' ? -1 : c.lantern ?? this.lantern(), // whoever it was when the question was asked
      missed: this.missed(me),
      late: s ? s.late : 0,
      goal: s ? STORY.goal(s) : '',
      clock: s ? (s.time + s.late) % 1440 : null,
      posters: tv && this.stage === 'lobby' ? STORY.posters : undefined,
    };
    if (tv && this.scene && this.stage !== 'lobby') v.scene = this.scene;
    const cast = (l) => ({ who: l.who, name: STORY.cast[l.who].name, color: STORY.cast[l.who].color, role: l.role, text: l.text, clip: l.clip });
    if (this.stage === 'title') Object.assign(v, { place: c.place, words: c.words });
    else if (this.stage === 'beat') Object.assign(v, { fx: c.fx, reel: c.last });
    else if (this.stage === 'scene') {
      const l = c.lines[c.i];
      Object.assign(v, { line: { ...cast(l), fx: l.d.fx }, next: c.lines[c.i + 1]?.clip, skipped: c.skips.has(me), skips: c.skips.size });
    } else if (this.stage === 'choose')
      Object.assign(v, { ask: c.ask, options: c.labels, no: c.no, mine: c.votes.has(me) ? c.votes.get(me) : -1, can: this.overrides.can(this.people[me], this.here()), votes: [...c.votes].map(([seat, o]) => ({ seat, o })), limit: c.limit });
    else if (this.stage === 'override') {
      const o = this.overrides, able = o.able(this.here());
      Object.assign(v, { ask: c.ask, options: c.labels, no: c.no, picked: c.picked, forced: c.forced, limit: c.limit, votes: [...c.votes].map(([seat, o]) => ({ seat, o })), by: this.people.indexOf(o.by), can: able.includes(this.people[me]), able: able.map((p) => this.people.indexOf(p)) });
    } else if (this.stage === 'result')
      Object.assign(v, { ask: c.ask, options: c.labels, no: c.no, picked: c.picked, tally: c.tally, tie: c.tie, byLantern: c.byLantern, silent: c.silent, forced: c.forced, note: c.note, lateBy: c.late, votes: [...c.votes].map(([seat, o]) => ({ seat, o })) });
    else if (this.stage === 'action') {
      const live = [...c.live.values()];
      Object.assign(v, { kind: c.kind, label: c.label, ms: c.ms, need: c.need, stakes: c.stakes, mine: c.voters.includes(me), done: c.results.has(me), live: live.length ? live.reduce((a, b) => a + b, 0) / Math.max(1, this.playing().length) : 0 });
    } else if (this.stage === 'actionDone') Object.assign(v, c);
    else if (this.stage === 'end') Object.assign(v, c, { album: this.album?.see(tv ? null : this.people[me], this.people) });
    return v;
  }
}

module.exports = { Party, CAP, TIMERS, PACES, MOST };
