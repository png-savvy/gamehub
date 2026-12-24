'use strict';
// 72 Hours: Canopy's story, retold with its own lines and voices: six chapters and 30 endings.
// A node: { amb, shot, fx, lines, and then one of next | choice | search | action | end }.
//   shot    names a picture in staging.js (set, who stands where, camera). A line may name its own.
//   choice  { ask, options: [{ t, if, no, fx, note, after, to }] }: "no" says why an option is shut, "after" is what the ending recalls.
//   action  { kind: 'pull' | 'still' | 'dodge', label, ms, need, ok, fail, okFx, failFx, okNote, failNote, after }
//   search  { ask, picks, spots, then }: turned below into one vote per pick.
// Only characters speak.
const STAGING = require('./staging');
const { voiceKey } = require('./key');

const cast = {
  ROSA: { name: 'Rosa', role: 'the pilot', color: '#ffb35c' },
  TEO: { name: 'Teo', role: 'her mechanic, 17', color: '#8fdc8a' },
  SAM: { name: 'Sam', role: 'the village doctor', color: '#8ccbff' },
  GRANT: { name: 'Grant', role: 'a stranger in a hurry', color: '#f0dc8c' },
  LUZ: { name: 'Luz', role: 'control tower, by radio', color: '#d6b4ff' },
  BRITO: { name: 'Brito', role: 'works for Señor Vargas', color: '#ff8d7a' },
  VARGAS: { name: 'Vargas', role: 'owns the mine', color: '#e07a5f' },
  ANA: { name: 'Ana', role: "Teo's mother", color: '#ffd9a0' },
  RUIZ: { name: 'Captain Ruiz', role: 'provincial police', color: '#9fb4c8' },
};
const chapters = [
  { title: 'Puerto Lume', when: 'Day 1, 6:40 in the morning', where: 'A small airstrip in the jungle', goal: 'Fly the vaccine to Itai', cost: 0 },
  { title: 'The Crash', when: 'Day 1, 11:20 in the morning', where: 'Somewhere above the Serpa', goal: 'Get everyone down alive', cost: 2 },
  { title: 'The Green', when: 'Day 2, 6:00 in the morning', where: 'The jungle, west of the Serpa', goal: 'Reach the river', cost: 19 },
  { title: 'Night', when: 'Day 2, 9:00 at night', where: 'One hour from the river', goal: 'Live until morning', cost: 13 },
  { title: 'The River', when: 'Day 3, 5:30 in the morning', where: 'The Serpa, in flood', goal: 'Get the box to Itai', cost: 8 },
  { title: 'Itai', when: 'Day 3, 5:40 in the evening', where: 'A village on the river', goal: 'Finish it', cost: 8 },
];

const nodes = {};
const CH6 = require('./ch6'),
  ENDINGS = require('./endings');
[require('./ch1'), require('./ch2'), require('./ch3'), require('./ch4'), require('./ch5'), { ...CH6.nodes, ...ENDINGS.nodes }].forEach((file, ch) => {
  for (const [id, n] of Object.entries(file)) nodes[id] = { ...n, id, ch };
});
const TOOK = { radio: 'You took the radio.', flare: 'You took the flare gun, with its one shell.', machete: 'You took the machete, and could cut your way through the forest.', medkit: "You took the first aid kit, for Sam's leg.", case: "You broke open Grant's case, and found the ledger." };
const HINT = { radio: 'Somebody might hear you.', flare: 'One shell. One chance to be seen.', machete: 'You can cut through anything now.', medkit: 'Sam can treat that leg.', case: 'It is much too heavy to be clothes.' };
for (const n of Object.values({ ...nodes })) {
  if (!n.search) continue;
  const { ask, picks, spots, then } = n.search;
  for (let i = 1; i <= picks; i++) {
    const next = i < picks ? `${n.id}_${i + 1}` : then;
    const choice = {
      ask: i < picks ? ask : 'One more. What else do you grab?',
      options: spots.map((p) => ({
        t: p.t,
        if: (s) => !s.took?.[p.id] && (!p.if || p.if(s)),
        fx: (s) => (((s.took ||= {})[p.id] = 1), p.fx(s)),
        note: HINT[p.id],
        after: TOOK[p.id],
        to: `${n.id}_${p.id}_${i}`,
      })),
    };
    if (i === 1) n.choice = choice;
    else nodes[`${n.id}_${i}`] = { id: `${n.id}_${i}`, ch: n.ch, amb: n.amb, shot: n.shot, lines: [], choice };
    for (const p of spots) nodes[`${n.id}_${p.id}_${i}`] = { id: `${n.id}_${p.id}_${i}`, ch: n.ch, amb: n.amb, shot: n.shot, lines: p.lines, next };
  }
  delete n.search;
}

const initial = () => ({ f: {}, items: {}, met: {}, hours: 72, danger: 0, bond: { sam: 0, teo: 0, grant: 0 }, injury: { rosa: 0, teo: 0, sam: 1, grant: 0 } });
const at = (v, s) => (typeof v === 'function' ? v(s) : v);
// The lines of a node for this state, flattened, each with the shot it plays in.
function lines(node, s) {
  const out = [];
  let shot = at(node.shot, s);
  const add = (l) => {
    if (typeof l === 'function') return add(l(s));
    if (!l) return;
    if (Array.isArray(l[0])) return l.forEach(add);
    if (l[2]) shot = l[2];
    const by = at(l[0], s);
    const line = { who: by.replace(/[@~]$/, ''), text: l[1].replace(/ *\| */g, ' '), say: l[1], shot, fx: l[3], mood: l[4], radio: by.endsWith('@'), thought: by.endsWith('~') };
    line.clip = voiceKey({ ...line, text: l[1] });
    out.push(line);
  };
  (node.lines || []).forEach(add);
  return out;
}
// A line outside the scenes, made the same way.
function say(who, text, mood) {
  const line = { who, text: text.replace(/ *\| */g, ' '), say: text, mood };
  return { ...line, clip: voiceKey({ ...line, text }) };
}
module.exports = { say, cast, chapters, nodes, initial, at, lines, fates: ENDINGS.fates, alive: CH6.helpers.alive, stage: STAGING, start: 'c1_open' };
