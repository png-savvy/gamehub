// A copy. Edit story-games/override/override.mjs, then run: node story-games/profile/copy.js
// Overriding a vote. Everybody gets the same number of overrides for a whole story, chosen before it starts. While a vote is
// open, anybody with one left may spend it to force their own answer. Only then do the others get a moment to spend one of
// theirs and force another. A vote nobody overrides takes no longer than it would without any of this.
// It takes two people. This only keeps count; each game's engine runs the stages.
export const MOST = 3; // overrides a person can be given; 0 plays without them
export const COUNTER = 6000; // how long an override can be overridden

export class Overrides {
  constructor(each = 1) {
    Object.assign(this, { each, used: new Map(), by: null, okay: new Set() });
  }
  left(who) {
    return Math.max(0, this.each - (this.used.get(who) || 0));
  }
  spend(who, n = 1) {
    this.used.set(who, (this.used.get(who) || 0) + n);
  }
  // a new question: nobody has forced anything yet
  open() {
    Object.assign(this, { by: null, okay: new Set() });
  }
  can(who, here) {
    return who != null && here.length > 1 && who !== this.by && this.left(who) > 0;
  }
  // Returns what to say about it, or '' if they may not. name(who) is what people call them.
  force(who, here, name) {
    if (!this.can(who, here)) return '';
    const was = this.by;
    this.spend(who);
    Object.assign(this, { by: who, okay: new Set() });
    return was === null ? `${name(who)} overrode the vote.` : `${name(who)} overrode ${name(was)}.`;
  }
  // "Let it stand": nobody has to wait for this person.
  fine(who, here) {
    if (this.by === null || !this.can(who, here) || this.okay.has(who)) return false;
    this.okay.add(who);
    return true;
  }
  // who could still override the override, and has not let it stand
  able(here) {
    return here.filter((w) => this.can(w, here) && !this.okay.has(w));
  }
}
