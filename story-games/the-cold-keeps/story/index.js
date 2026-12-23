'use strict';
// The Cold Keeps. The story is data: a node is a scene. Nobody narrates; only people speak.
//   place  out | in | store: whose portrait is used when somebody other than Nell speaks, and how the room sounds
//   lines  [speaker, text, { shot, mood, fx }] or a function of the state giving one, a list, or nothing
// then ONE of: next, look, choice, action, end. Shots are named in render/scenes.py. `clues` are in clues.js.
// What the creature is, and why each plan works or fails, is written down in docs/RULES.md (spoilers).
const CLUES = require('./clues');
const cast = {
  NELL: { name: 'Nell', role: 'you, the engineer', color: '#cfe3ee' },
  IDRIS: { name: 'Idris', role: 'skipper of the Halcyon', color: '#f0b84a' },
  TAM: { name: 'Tam', role: 'deckhand, nineteen', color: '#ff8a80' },
  HALLORAN: { name: 'Dr Halloran', role: 'the station’s doctor', color: '#b9c7a5' },
  MARRACK: { name: 'Chief Marrack', role: 'on tape', color: '#a9a4c4' },
};
const chapters = [
  { title: 'Landfall', where: 'Skarn Island whaling station. July 1974, midwinter', when: '11:20 at night', clock: 23 * 60 + 20 },
  { title: 'Eleven Places', where: 'The mess hall', when: '11:50 at night', clock: 23 * 60 + 50 },
  { title: 'Night Shift', where: 'The long corridor', when: '1 in the morning', clock: 60 },
  { title: 'The Cold Store', where: 'Under the station', when: '2 in the morning', clock: 120 },
  { title: 'The Plan', where: 'The doctor’s room', when: '3:10 in the morning', clock: 190 },
  { title: 'High Water', where: 'Skarn Island', when: 'Before light', clock: 250 },
];
const goal = 'Work out what it wants. Get off the island alive';
const nodes = Object.assign({}, ...['ch1', 'ch2', 'ch3', 'ch4', 'plan', 'endings'].map((n) => require('./' + n)));
for (const [id, n] of Object.entries(nodes)) n.id = id;
const initial = () => ({ f: {}, saw: {}, dead: {}, taken: '', notes: {} });
const at = (v, s) => (typeof v === 'function' ? v(s) : v);
function lines(list, s) {
  const out = [];
  const add = (l) => {
    if (typeof l === 'function') return add(l(s));
    if (!l) return;
    if (Array.isArray(l[0]) || typeof l[0] === 'function') return l.forEach(add);
    out.push({ who: l[0], text: l[1], d: l[2] || {} });
  };
  (list || []).forEach(add);
  return out;
}
// Who is still standing beside you.
const alive = (s) => ['IDRIS', 'TAM', 'HALLORAN'].filter((w) => !s.dead[w] && (w !== 'HALLORAN' || s.f.doctor));
module.exports = { goal, cast, chapters, nodes, initial, at, lines, alive, CLUES, start: 'c1_open', ENDINGS: Object.values(nodes).filter((n) => n.end).length };
