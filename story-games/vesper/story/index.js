'use strict';
// The story is data. Each chapter file exports nodes; a node is a staged beat:
//   set    the paper set (public/stage/sets.js)
//   on     who stands where: { ADA: { x, f: 1|-1 (facing), pose, mood, sit, z } }; replaces the whole cast
//   put    the same, merged into the cast already on stage
//   env    { roll: 0..1 train speed, ... } passed to the set
//   lines  [speaker, text, { cam, mood, pose, put, fx, env }] or a function of the state returning one line / a list / nothing
// and then ONE of: next, choice, look, action, end ({ n, title, text }: one of the 36, see endings.js).
// cam: 'wide' | 'med:ADA' | 'cu:ADA' | 'two:ADA,EMIL' | 'detail:photo'. Nobody narrates: only characters speak.
const cast = {
  ADA: { name: 'Ada', role: 'conductor of the Vesper', color: '#f3b562' },
  EMIL: { name: 'Emil', role: 'Ada’s brother', color: '#e58a6b' },
  PIA: { name: 'Pia', role: 'nine years old', color: '#f7dc8b' },
  DAHL: { name: 'Inspector Dahl', role: 'secret police', color: '#a9bfd6' },
  JANEK: { name: 'Corporal Janek', role: 'Dahl’s assistant', color: '#8fc3a4' },
  BRUNO: { name: 'Bruno', role: 'drives the engine', color: '#d9a07c' },
  MARTA: { name: 'Marta', role: 'Pia’s mother', color: '#e88f9b' },
  ODILE: { name: 'Madame Odile', role: 'stage magician, retired', color: '#cf9ad9' },
};
const chapters = [
  { title: 'The Last Train', where: 'Karrow Station', when: '11:25 at night', clock: 23 * 60 + 25 },
  { title: 'Compartment Seven', where: 'Somewhere past Vell', when: '20 past midnight', clock: 20 },
  { title: 'The Extra Carriage', where: 'The mountains', when: '1:40 in the morning', clock: 100 },
  { title: 'The Dining Car', where: 'Higher up', when: '2:50 in the morning', clock: 170 },
  { title: 'Snow on the Line', where: 'Three kilometres from Halm', when: '4:35 in the morning', clock: 275 },
  { title: 'The Halm Bridge', where: 'The border', when: '10 minutes to six', clock: 350 },
];
const goal = 'Get Pia over the border before six';
const nodes = Object.assign({}, ...[1, 2, 3, 4, 5, 6].map((n) => require('./ch' + n)));
for (const [id, n] of Object.entries(nodes)) n.id = id;

// late: minutes behind the timetable. bond: how much each of them believes in Ada.
const initial = () => ({ f: {}, saw: {}, late: 0, bond: { emil: 0, pia: 0, dahl: 0, odile: 0 } });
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
// What became of everybody, for the last screen.
function fates(s) {
  const f = s.f, o = f.out, out = [];
  const add = (who, text) => out.push({ who, text });
  add('EMIL', f.emilDead ? 'never came back from the drift.' : f.emilTaken ? 'held the door, and was arrested.' : 'is alive, and still late for everything.');
  add('DAHL', f.locked ? 'was found in the dining car at noon, with two empty bowls.' : { 6: 'let her go.', 7: 'left his badge on the bridge.', 8: 'took her home.', 9: 'took her by force.' }[o] || (s.bond.dahl >= 2 ? 'watched the barrier close, and told his men to go home.' : 'watched the barrier close.'));
  add('JANEK', f.janekGone ? 'deserted, and walked eleven kilometres in the snow to do it.' : f.ally ? 'was very, very slow.' : f.janekScared ? 'told on you. He has not slept well since.' : 'still says sorry to everyone.');
  add('BRUNO', o === 5 ? 'never let go of the valve.' : f.bruno ? 'brought his engine home, black from hat to boots.' : 'has moved in with his sister. The soup is terrible.');
  add('ODILE', f.trunkNear ? 'still will not say how the trunk works.' : 'never got her trunk back from the baggage car.');
  return out;
}
module.exports = { goal, fates, cast, chapters, nodes, initial, at, lines, start: 'c1_open', ENDINGS: Object.values(nodes).filter((n) => n.end).length };
