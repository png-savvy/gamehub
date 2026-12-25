'use strict';
// How the script is written down. ADA('Text.', 'cu worry whistle') is one line: a shot, a mood, sometimes a pose and a sound.
//   shot   cu (the default) | med | wide | two:ADA,PIA | detail:photo
//   mood   calm worry angry sad shock afraid stern warm sly tired
//   pose   pose:point        anything else is a sound (public/sound.js)
const MOODS = ['calm', 'worry', 'angry', 'sad', 'shock', 'afraid', 'stern', 'warm', 'sly', 'tired'];
const who = (w) => (text, how = '') => {
  const d = { cam: 'cu:' + w };
  for (const t of how.split(' ').filter(Boolean)) {
    if (MOODS.includes(t)) d.mood = t;
    else if (t === 'cu' || t === 'med') d.cam = t + ':' + w;
    else if (t === 'wide' || /^(two|detail):/.test(t)) d.cam = t;
    else if (t.startsWith('pose:')) d.pose = t.slice(5);
    else d.fx = t;
  }
  return [w, text, d];
};
const cast = Object.fromEntries(['ADA', 'EMIL', 'PIA', 'DAHL', 'JANEK', 'BRUNO', 'MARTA', 'ODILE'].map((w) => [w, who(w)]));
// Who stands where, left to right: row('PIA:worry', 'ADA:stern:lamp'). Falsy names are left out. The two halves face each other.
const AT = { 1: [0], 2: [-0.55, 0.55], 3: [-1.05, 0, 1.0], 4: [-1.4, -0.45, 0.5, 1.4], 5: [-1.65, -0.85, 0, 0.8, 1.6] };
const row = (...names) => {
  const list = names.filter(Boolean).map((n) => n.split(':')), out = {};
  list.forEach(([w, mood = 'calm', pose = 'rest'], i) => (out[w] = { x: AT[list.length][i], f: i < list.length / 2 ? 1 : -1, mood, pose }));
  return out;
};
const PLACE = {
  platform: { amb: 'station', env: { roll: 0, steam: 1 } },
  leaving: { set: 'platform', amb: 'rolling', env: { roll: 0.45, steam: 1, door: 1 } },
  corridor: { amb: 'train', env: { roll: 1 } },
  room7: { set: 'compartment', amb: 'train_in', env: { roll: 1 } },
  night7: { set: 'compartment', amb: 'train_in', env: { roll: 1, dim: 1 } },
  van: { amb: 'train', env: { roll: 1 } },
  dining: { amb: 'train_in', env: { roll: 1 } },
  show: { set: 'dining', amb: 'train_in', env: { roll: 1, trunk: 1 } },
  roof: { amb: 'rolling', env: { roll: 1 } },
  side: { amb: 'rolling', env: { roll: 1 } },
  cab: { amb: 'rolling', env: { roll: 1 } },
  snow: { amb: 'station', env: { roll: 0 } },
  woods: { set: 'snow', amb: 'hush', env: { roll: 0, alone: 1 } },
  coupling: { amb: 'rolling', env: { roll: 1 } },
  dawn: { set: 'snow', amb: 'hush', env: { roll: 0, dawn: 1 } },
  river: { amb: 'hush', env: { roll: 0 } },
  bridge: { amb: 'station', env: { roll: 0 } },
  morning: { set: 'bridge', amb: 'station', env: { roll: 0, dawn: 1 } },
  home: { set: 'room', amb: 'train_in', env: { roll: 0 } },
  far: { set: 'exterior', amb: 'rolling', env: { roll: 1 } },
};
// scene('van', row(...), [lines], { next })
const scene = (place, on, lines, rest = {}) => ({ set: place, ...PLACE[place], on, lines, ...rest });
// the same place and people, only more to say
const more = (lines, rest = {}) => ({ lines, ...rest });

const is = {
  emil: (s) => s.f.emil === 'here',
  hunt: (s) => s.f.dahl === 'hunt', // looking for her, aboard
  pal: (s) => s.f.dahl === 'friend', // aboard, and no longer an enemy
  dahl: (s) => s.f.dahl === 'hunt' || s.f.dahl === 'friend',
  law: (s) => s.f.janek === 'law',
  ally: (s) => s.f.janek === 'ally',
};
// one wordless shot of an ending: shot('morning', row(...), 'wide', 4000, { play: 'cross', fx: 'whistle' })
const shot = (place, on, cam, ms, o = {}) => ({ set: place, ...PLACE[place], on: on || {}, cam, ms, ...o });
module.exports = {
  shot, ...cast, row, scene, more, is };
