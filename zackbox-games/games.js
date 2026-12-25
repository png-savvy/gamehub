'use strict';
const { randomInt } = require('node:crypto');
const games = [
  {
    name: 'Bad Briefs',
    desc: 'Pitch a terrible idea brilliantly.',
    task: 'Write a punchline. Each vote earns 100 points.',
    prompts: [
      'A slogan for a hotel that moves while you sleep',
      'The worst thing to hear from a self-driving car',
      'Name the first perfume for ghosts',
      'What would a pigeon put on its résumé?',
      'A terrible first line for a wedding toast',
      'Pitch a subscription nobody should ever buy',
      'A warning label for a time machine',
      'The fine print on a bargain parachute',
      'A new rule at the world’s strictest water park',
      'A job title for the person who eats your leftovers',
      'What should be illegal before 9 a.m.?',
      'The last message sent by a smart fridge',
    ],
  },
  {
    name: 'Doodle Derby',
    desc: 'Win the room with one ridiculous sketch.',
    task: 'Draw on your phone. Each vote earns 100 points.',
    prompts: [
      'A wizard failing a driving test',
      'A shark trying to blend in at a wedding',
      'A cowboy riding a shrimp',
      'The last slice of pizza making a getaway',
      'A very nervous volcano',
      'A crab on its first day as a dentist',
      'A haunted vending machine',
      'Two raccoons sharing a business suit',
      'A snail breaking the sound barrier',
      'The moon getting a haircut',
      'A hot dog walking a dog',
      'A dragon blowing out birthday candles',
    ],
  },
  {
    name: 'Ghostwriter',
    desc: 'Forge a friend’s answer. Find the original.',
    task: 'One person answers honestly. Everyone else writes a convincing fake.',
    prompts: [
      'What would I name my yacht?',
      'What would I hide in a secret room?',
      'What would I teach a parrot to say?',
      'What is my most useless talent?',
      'What would my wrestling name be?',
      'What would I take to a deserted island?',
      'What would I do if I were invisible for an hour?',
      'What snack would I ban forever?',
      'What would I name a pet dinosaur?',
      'What would I do with a surprise day off?',
      'What would I buy with my first million?',
      'What should my autobiography be called?',
    ],
  },
  {
    name: 'Split Decision',
    desc: 'Pick a side. Predict the room.',
    task: 'Choose privately, then guess how many picked A, yourself included.',
    prompts: [
      'Fly at walking speed|Run as fast as a train',
      'Live underwater|Live on the moon',
      'Always sing|Always whisper',
      'Fight a bear-sized duck|Fight fifty duck-sized bears',
      'Read minds|Pause time',
      'Always be late|Always be an hour early',
      'Give up music|Give up movies',
      'Have a rewind button|Have an undo button for texts',
      'Speak every language|Talk to animals',
      'Never do laundry|Never do dishes',
      'Breakfast for dinner|Dinner for breakfast',
      'Own a tiny castle|Own a giant treehouse',
    ],
  },
  {
    name: 'Odd Signal',
    desc: 'Spot the player with the other secret word.',
    task: 'Give a subtle clue. One player has a different word. Discuss, then vote.',
    prompts: [
      'Aquarium|Zoo',
      'Library|Bookstore',
      'Waterfall|Fountain',
      'Clown|Magician',
      'Submarine|Spaceship',
      'Karaoke|Concert',
      'Castle|Palace',
      'Coffee|Tea',
      'Thunder|Fireworks',
      'Train|Bus',
      'Beach|Pool',
      'Museum|Gallery',
    ],
  },
];
games.push(...require('./extras'));
const capacity = 12;
const menu = games.map(({ name, desc, task }) => ({ name, desc, task }));
menu.push({
  name: 'Grand Tour',
  desc: 'All ten games. One champion.',
  task: 'One round of each game in a surprise order.',
});
function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const clean = (v, n) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, n) : '');
class Party {
  constructor() {
    this.people = [];
    this.decks = games.map(() => []);
    this.selected = games.length;
    this.seq = 0;
    this.phase('lobby');
  }
  // Anybody can come in at any moment. In the middle of a game they start level with whoever is last, answer if answers are
  // still open, and otherwise vote where the round has a vote for them.
  join(name) {
    const playing = this.stage !== 'lobby' && this.people.length;
    this.people.push({ name, online: true, delta: 0, score: playing ? Math.min(...this.people.map((p) => p.score)) : 0 });
  }
  phase(name, seconds) {
    this.stage = name;
    this.seq++;
    this.deadline = seconds ? Date.now() + seconds * 1000 : 0;
    this.paused = 0;
  }
  // Anybody can stop the clock. Drafts stay on the phones; nothing is sent until the clock runs again.
  pause(on) {
    if (on === !!this.paused || (on && !this.deadline)) return;
    if (on) {
      this.paused = Math.max(1000, this.deadline - Date.now());
      this.deadline = 0;
    } else {
      this.deadline = Date.now() + this.paused;
      this.paused = 0;
    }
  }
  start() {
    if (this.people.length < 3 || this.people.some((p) => !p.online)) return;
    this.people.forEach((p) => (p.score = 0));
    this.order =
      this.selected === games.length ? shuffle(games.map((_, i) => i)) : Array(3).fill(this.selected);
    this.round = -1;
    this.special = randomInt(this.people.length);
    this.next();
  }
  next() {
    this.game = this.order[++this.round];
    const deck = this.decks[this.game];
    if (!deck.length) deck.push(...shuffle(games[this.game].prompts));
    this.subject = (this.special + this.round) % this.people.length;
    this.prompt = deck.pop();
    this.words = shuffle(this.prompt.split('|'));
    this.answers = new Map();
    this.votes = new Map();
    this.choices = [];
    this.people.forEach((p) => (p.delta = 0));
    this.captions = new Map();
    this.letters = null;
    this.winners = null;
    this.partner = new Map();
    if (this.game === 6) {
      const [question, ...answers] = this.prompt.split('|');
      this.prompt = question;
      this.words = shuffle(answers);
      this.key = this.words.indexOf(answers[0]);
    }
    if (this.game === 9) this.prizes = shuffle([120, 200, 300]);
    this.phase('write', [50, 75, 50, 30, 40, 65, 25, 40, 45, 45][this.game]);
  }
  submit(i, v) {
    if (this.stage === 'caption') {
      const text = clean(v, 60);
      if (!this.partner.has(i) || this.captions.has(i) || !text) return;
      this.captions.set(i, text);
      if (this.captions.size === this.partner.size) this.advance();
      return;
    }
    if (this.stage === 'write' && !this.answers.has(i)) {
      if (this.game === 1 || this.game === 5) {
        if (
          !Array.isArray(v) ||
          !v.length ||
          v.length > 1500 ||
          !v.every(
            (pt) =>
              Array.isArray(pt) &&
              pt.length === 3 &&
              pt.every(Number.isInteger) &&
              pt[0] >= 0 &&
              pt[0] <= 500 &&
              pt[1] >= 0 &&
              pt[1] <= 350 &&
              pt[2] >= -1 &&
              pt[2] <= 5,
          )
        )
          return;
      } else if (this.game === 6) {
        if (!Number.isInteger(v) || v < 0 || v > 3) return;
      } else if (this.game === 9) {
        if (
          !Array.isArray(v) ||
          v.length !== 3 ||
          !v.every((n) => Number.isInteger(n) && n >= 0) ||
          v.reduce((a, b) => a + b, 0) !== 10
        )
          return;
      } else if (this.game === 3) {
        if (v !== 0 && v !== 1) return;
      } else {
        v = clean(v, this.game === 4 ? 32 : this.game === 8 ? 60 : 100);
        if (
          !v ||
          (this.game === 4 && v.toLowerCase().includes(this.words[Number(i === this.subject)].toLowerCase()))
        )
          return;
      }
      this.answers.set(i, v);
      if (this.answers.size === this.people.length) this.advance();
    } else if (this.stage === 'vote' && this.options(i).includes(v) && !this.votes.has(i)) {
      this.votes.set(i, v);
      if (this.people.every((_, j) => this.votes.has(j) || !this.options(j).length)) this.advance();
    }
  }
  options(i) {
    if (this.game === 5) return this.letters?.get(i) ?? [];
    if (this.game === 7) return this.partner.has(i) ? this.choices.filter((j) => j !== i) : [];
    if (this.game === 6) return [0, 1, 2, 3];
    if (this.game === 8)
      return this.choices.flatMap((j, k) =>
        i === j || (this.choices.length > 3 && this.partner.get(j) === i) ? [] : [k],
      );
    if (this.game === 3) return Array.from({ length: this.answers.size + 1 }, (_, n) => n);
    if (this.game === 2 && i === this.subject) return [];
    return this.choices.flatMap((j, k) => (i === j ? [] : [k]));
  }
  advance() {
    if (this.stage === 'write') {
      this.choices = shuffle([...this.answers.keys()]);
      if (this.game === 4) this.choices = this.people.map((_, i) => i);
      this.void = this.answers.size < 2 || (this.game === 2 && !this.answers.has(this.subject));
      if (!this.void && [5, 7, 8].includes(this.game)) {
        // A shuffled cycle assigns every submitted item once, never to its creator.
        this.choices.forEach((id, k) => this.partner.set(id, this.choices[(k + 1) % this.choices.length]));
        if (this.game === 5) {
          this.letters = new Map(
            this.choices.map((j) => {
              const correct = this.partner.get(j);
              const others = shuffle(this.words.flatMap((_, k) => (k === correct || k === j ? [] : [k])));
              return [j, shuffle([correct, ...others.slice(0, 5)])];
            }),
          );
        }
        if (this.game === 8) {
          if (this.choices.length >= 3) return this.phase('caption', 45);
          this.void = true;
        }
      }
      if (!this.void && this.game !== 9) return this.phase('vote', this.game === 4 ? 45 : 30);
    } else if (this.stage === 'caption') {
      this.choices = shuffle([...this.captions.keys()]);
      this.void = this.choices.length < 2;
      if (!this.void) return this.phase('vote', 40);
    } else if (this.stage === 'reveal') {
      return this.round + 1 === this.order.length ? this.phase('final') : this.next();
    } else if (this.stage !== 'vote') return;
    const points = this.people.map(() => 0);
    this.counts = this.choices.map(() => 0);
    this.totalA = [...this.answers.values()].filter((v) => v === 0).length;
    if (!this.void && this.game === 9) {
      this.winners = this.prizes.map((price, k) => {
        const bids = [...this.answers].filter(([, bid]) => bid[k] > 0);
        const unique = bids.filter(([, bid]) => bids.filter(([, other]) => other[k] === bid[k]).length === 1);
        const winner = unique.sort((a, b) => b[1][k] - a[1][k])[0]?.[0];
        if (winner !== undefined) points[winner] += price;
        return winner ?? null;
      });
    } else if (!this.void) {
      for (const [i, v] of this.votes) {
        if (this.game === 5 || this.game === 7) {
          const partner = this.partner.get(i);
          if (v === partner) {
            points[i] += 150;
            if (this.game === 5) points[partner] += 150;
          }
          continue;
        }
        if (this.game === 6) {
          if (v === this.key) points[i] += this.answers.get(i) === v ? 200 : 100;
          continue;
        }
        if (this.game === 3) {
          points[i] = [200, 70][Math.abs(v - this.totalA)] || 0;
          continue;
        }
        const author = this.choices[v];
        this.counts[v]++;
        if (this.game === 8) {
          points[author] += 60;
          if (this.partner.get(author) !== i) points[this.partner.get(author)] += 60;
        } else if (this.game === 4) {
          if (author === this.subject) points[i] += 150;
          else if (i !== this.subject && this.answers.has(this.subject)) points[this.subject] += 80;
        } else if (this.game === 2 && author === this.subject) {
          points[i] += 150;
          points[author] += 50;
        } else points[author] += 100;
      }
    }
    this.people.forEach((p, i) => {
      p.delta = points[i];
      p.score += p.delta;
    });
    this.phase('reveal');
  }
  // Only public information and this player's private instructions cross the socket.
  view(i) {
    const state = {
      seq: this.seq,
      stage: this.stage,
      selected: this.selected,
      capacity,
      people: this.people,
      left: this.paused || Math.max(0, this.deadline - Date.now()),
      paused: !!this.paused,
      me: i,
    };
    if (this.stage === 'lobby') return state;
    Object.assign(state, { game: this.game, round: this.round + 1, rounds: this.order.length });
    if (this.stage === 'final') return state;
    const reveal = this.stage === 'reveal',
      write = this.stage === 'write';
    state.prompt = this.game === 4 ? 'Who got the other word?' : this.prompt;
    if (this.game === 2) state.subject = this.subject;
    if (this.game === 4 && i >= 0) state.secret = this.words[Number(i === this.subject)];
    state.done = [...(write ? this.answers : this.votes).keys()];
    if (this.game >= 5) {
      const partner = this.partner.get(i);
      if (this.game === 5) {
        state.prompt = 'What did your partner draw?';
        if (write && i >= 0) state.secret = this.words[i];
      }
      if (this.game === 6) {
        state.labels = this.words;
        if (!write) {
          state.first = this.answers.get(i);
          state.histogram = this.words.map((_, k) => [...this.answers.values()].filter((v) => v === k).length);
        }
        if (reveal) state.key = this.key;
      }
      if (this.game === 9) state.prizes = this.prizes;
      if (this.stage === 'caption') {
        state.done = [...this.captions.keys()];
        state.setup = this.answers.get(partner);
        state.eligible = this.partner.size;
        return state;
      }
      if (write) return state;
      state.options = this.options(i);
      state.eligible = this.people.filter((_, j) => this.options(j).length).length;
      if (!reveal && (this.game === 5 || this.game === 7)) {
        state.item = this.answers.get(partner);
        // Shuffle subject labels separately from seat order.
        if (this.game === 5 && partner !== undefined)
          state.buttons = this.letters.get(i).map((j) => ({ id: j, label: this.words[j] }));
      }
      if (this.game === 8) {
        state.entries = this.choices.map((j, k) => ({
          value: this.answers.get(this.partner.get(j)),
          caption: this.captions.get(j),
          author: reveal ? j : undefined,
          writer: reveal ? this.partner.get(j) : undefined,
          count: reveal ? this.counts[k] : undefined,
        }));
      }
      if (reveal) {
        state.void = this.void;
        if (this.game === 9) state.winners = this.winners;
        if (this.game !== 8)
          state.entries = this.people.map((_, j) => ({
            author: j,
            value: this.answers.get(j),
            guess: this.votes.get(j),
            label: this.game === 5 ? this.words[j] : undefined,
            partner: this.partner.get(j),
          }));
      }
      return state;
    }
    if (!write) {
      state.options = this.options(i);
      state.entries = this.choices.map((j, k) => ({
        value: this.answers.get(j),
        author: reveal || this.game === 4 ? j : undefined,
        count: reveal ? this.counts[k] : undefined,
      }));
      if (this.game === 3)
        state.entries = [...this.answers].map(([j, value]) =>
          reveal ? { author: j, value, guess: this.votes.get(j) } : {},
        );
    }
    if (reveal)
      Object.assign(state, { void: this.void, subject: this.subject, words: this.words, totalA: this.totalA });
    return state;
  }
}
module.exports = { Party, menu, clean, capacity };
