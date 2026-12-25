'use strict';
// The story is data; docs/STORY.md is the map. A node is a staged beat:
//   set, amb, env, on   the paper set, its sound, its weather, and who stands where (say.js has short words for all of this)
//   do     what it changes when it begins         beat   { play, ms } something acted out before the lines (public/stage/moves.js)
//   lines  what is said: [speaker, text, how], or a function of the state returning one line, a list, or nothing
// and then ONE of: next, choice, action (its `play` is acted out while the players do it), or end, with a `reel` of wordless shots before its title.
// Nobody narrates: only characters speak.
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
// The card before the first scene: where and when this is.
const opening = { place: 'Varnia, 1953', words: 'The border closes for good at six tomorrow morning. Tonight’s last train is the only way out.' };
const nodes = Object.assign({}, ...['boarding', 'night', 'talks', 'turns', 'border', 'endings'].map((f) => require('./' + f)));
for (const [id, n] of Object.entries(nodes)) n.id = id;

// f: what has happened. dahl hunt|friend|thrown|cut|asleep|trunk|tied, janek law|ally|locked|drunk|cut|tied, emil here|left|cuffed|fell|jail.
// late: minutes behind the timetable. heat: how close Dahl is. n: plans used. bond: how much they believe in Ada.
const initial = () => ({ f: { dahl: 'hunt', janek: 'law' }, used: {}, seen: {}, last: '', n: 0, heat: 0, late: 0, time: 1405, shift: 0, talked: 0, bond: { pia: 0, dahl: 0 } });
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
// What the players are trying to do right now, in the corner of the screen.
function goal(s) {
  const f = s.f;
  if (f.taken) return 'Get Pia back from Inspector Dahl';
  if (f.no && !f.emil) return 'Decide who gets on the train';
  if (!f.emil && !f.sold) return 'Leave Karrow Station on time';
  return s.seen.a_room || f.told ? 'Get Pia to her mother before six' : 'Hide Pia from the secret police';
}
// What became of everybody, on the last page.
function fates(s) {
  const f = s.f, out = [], add = (who, text) => text && out.push({ who, text });
  add('ADA', f.ada === 'river' ? 'is somewhere down the river.' : f.stay ? 'stayed on this side, and never said she was sorry.' : '');
  add('EMIL', { here: f.forgave ? 'writes to Ada every week. The letters are far too long.' : 'is alive, and still late for everything.', left: 'was arrested on the platform, and sang in the police car.', cuffed: 'was found in the baggage car, asleep on the mail.', fell: 'walked out of the snow two days later, with a dog.', jail: 'is teaching his whole prison to dance.' }[f.emil] || 'was arrested at Karrow Station, holding Pia’s mitten.');
  add('DAHL', f.home ? 'took Pia home, and locked the door.' : f.over ? 'burns the toast every Sunday.' : { hunt: 'told his men to go home, and stayed on the bridge.', friend: f.pages ? 'got a letter from Marta. It said: “Page six was very useful.”' : 'gave back his badge.', thrown: 'never found his hat.', cut: 'was found with half a train, and no explanation.', asleep: 'woke up on Tuesday.', trunk: 'was let out of the trunk in Vienna, to loud applause.', tied: 'still has the tablecloth.' }[f.dahl]);
  add('JANEK', { law: 'still says sorry to everyone.', ally: 'left the police, and planted a garden.', locked: 'was let out of the washroom in the spring.', drunk: 'woke up with no trousers, and no regrets.', cut: 'made soup for everybody in the back half of the train.', tied: 'made friends with the baker.' }[f.janek]);
  add('BRUNO', f.wife ? 'walked across the bridge, and knocked on a kitchen door.' : s.seen.e_smash ? 'got his picture in the newspaper, twice.' : f.broken ? 'is still mending his engine.' : f.rough ? 'has forgiven you for the shovel. Nearly.' : 'drove his engine home, and slept for a week.');
  add('ODILE', f.odileJail ? 'escaped from prison in a laundry basket.' : f.trunk || f.dahl === 'trunk' ? 'is booked in Vienna until 1961.' : 'finished her soup.');
  return out;
}
module.exports = { goal, fates, cast, opening, nodes, initial, at, lines, start: 'a_open', ENDINGS: Object.values(nodes).filter((n) => n.end).length, posters: Object.values(nodes).filter((n) => n.end).map((n) => ({ n: n.end.n, title: n.end.title, tag: n.end.tag })) };
