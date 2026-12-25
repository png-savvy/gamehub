'use strict';
// Where the night goes when a scene is over. The players choose what they do; this only decides what comes at them in between.
// s.n   how many plans they have used up. Four, and the train is at the border.
const onward = (s) => {
  const f = s.f;
  if (!s.seen.a_room && !f.sold && !f.told) return 'a_room'; // first of all: who is this girl?
  if (f.taken && !s.seen.x_ask) return 'x_ask';
  if (f.strand) return f.button ? 'r_snow' : 'r_button';
  if (!f.taken && f.dahl === 'hunt' && s.heat >= 3 && !s.seen.k_door) return 'k_door';
  if (!f.taken && s.n >= 2 && !f.button) return 't_button';
  if (f.taken || s.n >= 4) return s.seen.d_drift || f.bruno ? 'z_open' : 'd_drift';
  // a quiet scene after every plan, if there is one left with somebody who is here
  if (s.n && s.talked < s.n) {
    const open = TALKS.filter(([id, can]) => !s.seen[id] && can(s)).map(([id]) => id);
    if (open.length) {
      s.talked = s.n;
      return s.n === 3 ? 'q_marta' : open[(s.shift + (s.used.van ? 1 : 0) + (s.used.show ? 2 : 0)) % open.length];
    }
  }
  return 'hub';
};
const TALKS = [
  ['q_emil', (s) => s.f.emil === 'here'],
  ['q_dahl', (s) => s.f.dahl === 'hunt' && s.f.janek === 'law'],
  ['q_pia', () => true],
  ['q_odile', () => true],
  ['q_janek', (s) => s.f.janek === 'law' && s.f.dahl === 'hunt'],
  ['q_bruno', (s) => !!s.f.bruno],
  ['q_dahl2', (s) => s.f.dahl === 'friend'],
];
// The six o'clock in the corner. Every plan moves it on; `late` is added on top.
const NIGHT = [1480, 1540, 1600, 1660, 1715];
module.exports = { onward, NIGHT };
