'use strict';
// Plays the story: walks the nodes, picks the picture for each line, counts votes, remembers every chapter's start. One TV (seat -1) and up to 12 phones.
// Stages: lobby > title > scene > look | choose > override > result | action > actionDone > ... > end.
// With no phone online the TV itself votes, looks and plays the action moments. Ties go to whoever holds the lantern,
// which passes to the next player each chapter.
const STORY = require('./story');
const { voiceKey } = require('./story/key');
const { at, CLUES } = STORY;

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
    Object.assign(this, { clock, rand, people: [], stage: 'lobby', seq: 0, settings: { timer: 2, pace: 1, overrides: 1, gore: 0 }, deadline: 0, cur: {}, paused: null, s: null, log: [], scene: null, tv: {}, book: new Book(), album: null, overrides: new Overrides(), notes: new Map(), saves: [] });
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
    for (const k of ['votes', 'results', 'picks', 'live']) {
      if (this.cur[k]) this.cur[k] = new Map([...this.cur[k]].filter(([i]) => i !== seat).map(([i, v]) => [shift(i), v]));
    }
    this.notes = new Map([...this.notes].filter(([i]) => i !== seat).map(([i, v]) => [shift(i), v]));
    for (const k of ['skips', 'ready']) if (this.cur[k]) this.cur[k] = new Set([...this.cur[k]].filter((i) => i !== seat).map(shift));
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
    return on.length ? on[Math.max(0, this.s?.ch || 0) % on.length] : -1;
  }
  // Somebody left or came back mid-question: nobody should wait for a phone that is gone.
  presence() {
    if (this.stage === 'choose' && this.cur.votes.size) this.hurryVote();
    else if (this.stage === 'look') this.checkLook();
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
    this.s = Object.assign(STORY.initial(), { node: null, ch: -1, seen: {}, met: {}, place: 'out' });
    this.log = [];
    this.book = new Book();
    this.album = null;
    this.overrides = new Overrides(this.settings.overrides);
    this.notes = new Map();
    this.saves = [];
    this.scene = { shot: 'sea', amb: 'sea' };
    for (const p of this.people) Object.assign(p, { votes: 0, agree: 0, late: false });
    this.go(STORY.start);
  }
  // After an ending: go back to the beginning of a chapter you have reached, with everything as it was then.
  retry(ch) {
    const save = this.saves[ch];
    if (this.stage !== 'end' || !save) return false;
    const was = JSON.parse(save);
    Object.assign(this, { s: was.s, log: was.log, scene: was.scene, notes: new Map(was.notes) });
    this.saves.length = ch;
    this.overrides = new Overrides(this.overrides.each);
    for (const [name, used] of was.overrides) { const who = this.people.find((p) => p.name === name); if (who) this.overrides.spend(who, used); }
    this.book.pages.length = was.pages; // what was undone does not count
    this.album = null;
    this.go(was.id);
    return true;
  }
  go(id) {
    const node = STORY.nodes[id];
    if (!node) throw new Error('Missing story node: ' + id);
    if (node.ch !== undefined && node.ch !== this.s.ch) {
      this.saves[node.ch] = JSON.stringify({ id, s: this.s, log: this.log, scene: this.scene, notes: [...this.notes], pages: this.book.pages.length, overrides: this.people.map((p) => [p.name, this.overrides.each - this.overrides.left(p)]) });
      this.s.ch = node.ch;
      return this.setStage('title', { ...STORY.chapters[node.ch], id }, this.ms(6500));
    }
    this.enter(id);
  }
  enter(id) {
    const node = STORY.nodes[id],
      s = this.s;
    s.node = id;
    s.seen[id] = 1;
    if (node.place) s.place = node.place;
    if (node.amb) this.scene.amb = node.amb;
    this.after = () => this.afterRead(node);
    const lines = STORY.lines(node.lines, s);
    if (!lines.length) return this.after();
    for (const l of lines) l.clip = voiceKey(l.who, l.text);
    this.setStage('scene', { lines, i: 0, skips: new Set() });
    this.direct();
  }
  // A line names its picture. Without one we look at whoever is speaking. Nell is never seen: she is the one looking.
  portrait(who) {
    if (who === 'HALLORAN' && !this.s.f.doctor) return 'doctor';
    return `${who}_${this.s.place === 'out' ? 'out' : 'in'}`;
  }
  direct() {
    const l = this.cur.lines[this.cur.i];
    this.scene.shot = at(l.d.shot, this.s) || this.portrait(l.who);
    // The breath in front of a face is real evidence: whoever has been taken has none.
    this.scene.breath = l.who !== 'NELL' && this.s.taken !== l.who && !this.s.dead[l.who] ? l.who : '';
    // who somebody is stays under their name the first two times they speak
    const met = this.s.met;
    met[l.who] = (met[l.who] || 0) + 1;
    l.role = met[l.who] <= 2 ? STORY.cast[l.who].role : '';
    this.deadline = this.clock() + this.lineTime(l);
  }
  picture(shot) {
    const v = at(shot, this.s);
    if (v) this.scene.shot = v;
    this.scene.breath = '';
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
    if (node.end) return this.finish(node.end);
    if (node.look && !this.s.seen['look_' + node.id]) return this.openLook(node);
    if (node.choice) return this.openChoice(node);
    if (node.action) return this.openAction(node);
    this.go(at(node.next, this.s));
  }

  // ---------- look: nobody has time to see everything. Each person sees their own things and has to tell the others ----------
  openLook(node) {
    this.s.seen['look_' + node.id] = 1;
    this.picture(node.look.shot);
    const spots = node.look.spots.map((id) => ({ id, ...CLUES[id], shot: node.look.shots[id] }));
    this.setStage('look', { node: node.id, ask: node.look.ask, spots, picks: new Map(), ready: new Set() }, this.solo() ? 0 : 120000);
  }
  // Alone you look three times, two people twice each. There is always one thing nobody has time for.
  looks() {
    return Math.max(1, 4 - this.voters().length);
  }
  look(seat, i) {
    const c = this.cur;
    if (this.paused || this.stage !== 'look' || !Number.isInteger(i) || !c.spots[i]) return false;
    if (seat < 0 && !this.solo()) return false;
    const mine = c.picks.get(seat) || [];
    if (mine.includes(i) || mine.length >= this.looks()) return false;
    const taken = [...c.picks.values()].flat();
    if (taken.includes(i) && new Set(taken).size < c.spots.length) return false;
    c.picks.set(seat, [...mine, i]);
    this.s.saw[c.spots[i].id] = 1;
    this.book.found(this.who(seat), c.spots[i].id);
    this.notes.set(seat, [...(this.notes.get(seat) || []), c.spots[i].id]);
    if (seat < 0) this.scene.shot = c.spots[i].shot; // with phones the TV stays wide: what somebody found is theirs to tell
    c.at = i;
    return true;
  }
  ready(seat) {
    const c = this.cur;
    if (this.paused || this.stage !== 'look' || (c.picks.get(seat) || []).length < this.looks()) return false;
    c.ready.add(seat);
    this.checkLook();
    return true;
  }
  checkLook() {
    if (!this.waiting((i) => this.cur.ready.has(i))) this.go(STORY.nodes[this.cur.node].look.then);
  }

  // ---------- choices ----------
  openChoice(node) {
    this.picture(node.choice.shot);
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
    const knew = new Set(Object.keys(s.saw));
    this.book.settle(o, byLantern >= 0 ? this.who(byLantern) : null);
    if (option.fx) option.fx(s);
    // something everybody learned together goes into every notebook
    for (const id of Object.keys(s.saw)) if (!knew.has(id)) for (const v of this.voters()) this.notes.set(v, [...(this.notes.get(v) || []), id]);
    this.log.push({ ch: s.ch, picked: c.labels[o], after: at(option.after, s) });
    this.setStage(
      'result',
      { ask: c.ask, labels: c.labels, no: c.no, picked: o, tally, tie, byLantern, silent, forced, note: at(option.note, s), votes: c.votes },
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
    this.picture(a.shot);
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
    this.log.push({ ch: s.ch, picked: a.label, after: at(a.after, s) });
    this.setStage('actionDone', { ok, label: a.label, note: at(ok ? a.okNote : a.failNote, s) }, this.ms(3200));
    this.after = () => this.go(at(ok ? a.ok : a.fail, s));
  }

  finish(end) {
    this.picture(end.shot);
    this.setStage('end', {
      ...end,
      of: STORY.ENDINGS,
      // which clues held the answer, and whether anybody looked. What an unseen one says stays a secret.
      clues: end.clues.map((id) => ({ t: CLUES[id].t, clue: this.s.saw[id] ? CLUES[id].clue : null })),
      log: this.log.map((l) => ({ ch: l.ch, after: l.after })),
      chapters: this.saves.map((_, i) => STORY.chapters[i].title),
      agree: this.people.map((p) => ({ name: p.name, agree: p.votes ? Math.round((100 * p.agree) / p.votes) : 0 })),
    });
    this.portraits();
  }

  // ---------- who everybody was (story/profile.mjs) ----------
  who(seat) {
    return seat < 0 ? this.tv : this.people[seat];
  }
  portraits() {
    const phones = this.people.some((who) => this.book.asks(who).length);
    const people = phones ? this.people.map((who) => ({ who, name: who.name })) : [{ who: this.tv, name: 'You' }];
    const speak = (who, text) => ({ name: STORY.cast[who].name, color: STORY.cast[who].color, text, clip: voiceKey(who, text), tape: who === 'MARRACK' });
    this.album = new Album(read(this.book, people, CHARACTER, { speak }), (l) => timings[l.clip]);
    this.hold();
  }
  hold() {
    const ms = this.album.time(!this.solo());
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
    else if (this.stage === 'result' || this.stage === 'actionDone') this.after();
    else if (this.stage === 'choose' && this.cur.votes.size) this.resolveChoice();
    else if (this.stage === 'look' && !this.solo()) this.go(STORY.nodes[this.cur.node].look.then);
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
    else if (this.stage === 'look') this.go(STORY.nodes[this.cur.node].look.then);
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
      ch: s ? s.ch : -1,
      goal: STORY.goal,
      clock: s && s.ch >= 0 ? STORY.chapters[s.ch].clock : null,
    };
    if (tv && this.scene && this.stage !== 'lobby') v.scene = this.scene;
    // the notebook holds only what this person has seen, and what was found on the big screen, which everybody saw
    v.notes = [...new Set([...(this.notes.get(-1) || []), ...(this.notes.get(me) || [])])].map((id) => ({ t: CLUES[id].t, clue: CLUES[id].clue }));
    const cast = (l) => ({ who: l.who, name: STORY.cast[l.who].name, color: STORY.cast[l.who].color, role: l.role, text: l.text, clip: l.clip });
    if (this.stage === 'title') Object.assign(v, { title: c.title, where: c.where, when: c.when });
    else if (this.stage === 'scene') {
      const l = c.lines[c.i];
      Object.assign(v, { line: { ...cast(l), fx: l.d.fx, tape: l.who === 'MARRACK' }, next: c.lines[c.i + 1]?.clip, skipped: c.skips.has(me), skips: c.skips.size });
    } else if (this.stage === 'choose')
      Object.assign(v, { ask: c.ask, options: c.labels, no: c.no, mine: c.votes.has(me) ? c.votes.get(me) : -1, can: this.overrides.can(this.people[me], this.here()), votes: [...c.votes].map(([seat, o]) => ({ seat, o })), limit: c.limit });
    else if (this.stage === 'override') {
      const o = this.overrides, able = o.able(this.here());
      Object.assign(v, { ask: c.ask, options: c.labels, no: c.no, picked: c.picked, forced: c.forced, limit: c.limit, votes: [...c.votes].map(([seat, o]) => ({ seat, o })), by: this.people.indexOf(o.by), can: able.includes(this.people[me]), able: able.map((p) => this.people.indexOf(p)) });
    } else if (this.stage === 'result')
      Object.assign(v, { ask: c.ask, options: c.labels, no: c.no, picked: c.picked, tally: c.tally, tie: c.tie, byLantern: c.byLantern, silent: c.silent, forced: c.forced, note: c.note, votes: [...c.votes].map(([seat, o]) => ({ seat, o })) });
    else if (this.stage === 'look') {
      const mine = c.picks.get(me) || [];
      const by = c.spots.map((_, i) => [...c.picks].filter(([, p]) => p.includes(i)).map(([seat]) => seat));
      // Clues are private: a screen is only ever sent the ones it found.
      Object.assign(v, { ask: c.ask, spots: c.spots.map((sp, i) => ({ id: sp.id, t: sp.t, by: by[i], clue: mine.includes(i) ? sp.clue : null, shot: mine.includes(i) ? sp.shot : null })), mine, at: c.at ?? -1, looks: this.looks(), ready: [...c.ready], open: by.every((b) => b.length) });
    } else if (this.stage === 'action') {
      const live = [...c.live.values()];
      Object.assign(v, { kind: c.kind, label: c.label, ms: c.ms, need: c.need, stakes: c.stakes, mine: c.voters.includes(me), done: c.results.has(me), live: live.length ? live.reduce((a, b) => a + b, 0) / Math.max(1, this.playing().length) : 0 });
    } else if (this.stage === 'actionDone') Object.assign(v, c);
    else if (this.stage === 'end') Object.assign(v, c, { album: this.album?.see(tv ? null : this.people[me], this.people) });
    return v;
  }
}

module.exports = { Party, CAP, TIMERS, PACES, MOST };
