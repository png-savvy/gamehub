'use strict';
// Chapter 6: The Halm Bridge. Everything decided so far is counted here; `outcome` turns it into one of twelve ways it
// ends, and `version` into what became of the names. The 36 last scenes are in endings.js.
const gone = (s) => s.f.list === 'burned' || s.f.list === 'dahl' || (s.f.list === 'emil' && s.f.emilDead);
const cross = (s) => (s.f.emilDead ? 3 : s.f.bruno ? 5 : s.f.emilTaken ? 2 : 1);
function outcome(s, how) {
  const pia = s.bond.pia, dahl = s.bond.dahl, knows = s.f.told;
  if (how === 'ask') {
    if (pia < 0) return 11; // she has been lied to too often to choose any of you
    if (knows) return s.f.locked || dahl < 2 || pia < 1 ? (pia > 0 ? cross(s) : 10) : dahl >= 4 ? 7 : cross(s);
    if (dahl >= 1 && !s.f.locked) return 8;
    return pia > 0 ? 10 : 11;
  }
  if (how === 'run') {
    if (pia < -1) return 11;
    if (s.f.ally || s.f.locked) return cross(s);
    if (s.f.emilDead) return 9; // nobody left to stand in the way
    s.f.emilTaken = true;
    return s.f.bruno ? 5 : 2;
  }
  if (how === 'own') return s.f.logged ? 4 : pia > 0 ? 10 : 9;
  if (how === 'father') return dahl >= 5 ? 7 : dahl >= 2 ? 6 : dahl >= 0 ? 8 : 9;
  if (how === 'trunk') return s.f.ally || s.f.locked || s.f.unseen || dahl >= 2 ? cross(s) : 9;
}
function version(s) {
  if (s.f.read || s.f.list === 'trunk') return 'told';
  if (gone(s) || s.f.dropped) return 'lost';
  if (s.f.list === 'emil') return s.f.emilTaken ? 'lost' : 'told';
  return 'kept';
}
const go = (how) => (s) => 'c6_o' + (s.f.out = outcome(s, how));
const bridge = (s) => ({
  ADA: { x: -0.55, f: 1, pose: 'rest', mood: 'worry' },
  ...(s.f.inTrunk === 'pia' ? { ODILE: { x: 0.2, f: 1, pose: 'rest', mood: 'calm' } } : { PIA: { x: 0.05, f: 1, pose: 'rest', mood: 'worry' } }),
  ...(s.f.locked ? {} : { DAHL: { x: -1.35, f: 1, pose: 'behind', mood: 'sad' } }),
  MARTA: { x: 1.45, f: -1, pose: 'plead', mood: 'worry' },
});
module.exports = {
  c6_open: {
    ch: 5,
    set: 'bridge',
    amb: 'station',
    env: { roll: 0 },
    on: bridge,
    lines: [
      ['MARTA', 'Is that the Vesper? Is she on it? Is my daughter on it?', { cam: 'wide', mood: 'afraid' }],
      (s) => (s.f.inTrunk === 'pia' ? ['ODILE', 'Not one word, dear. The trick is not finished.', { cam: 'cu:ODILE', mood: 'sly' }] : ['PIA', 'That lady has my nose.', { cam: 'cu:PIA', mood: 'shock' }]),
      (s) => (s.f.locked ? ['ADA', 'Ten minutes, and nobody behind us. Walk.', { cam: 'cu:ADA', mood: 'worry' }] : ['DAHL', 'Conductor. That is far enough.', { cam: 'cu:DAHL', mood: 'sad' }]),
      (s) => (s.f.locked ? null : s.f.trusted ? ['DAHL', 'I said I did not know what I would do. I still do not.', { cam: 'med:DAHL', mood: 'worry' }] : s.f.traded ? ['DAHL', 'I kept my word. I finished my soup.', { cam: 'med:DAHL', mood: 'stern' }] : ['DAHL', 'There are nine rifles on this side of the line, and they are all looking at my hand.', { cam: 'med:DAHL', mood: 'stern' }]),
    ],
    next: (s) => (gone(s) || s.f.list === 'trunk' ? 'c6_last' : 'c6_names'),
  },
  c6_names: {
    lines: [
      (s) => (s.f.list === 'emil' ? ['ADA', 'Emil has the list. They are searching coats at the barrier.', { cam: 'cu:ADA', mood: 'afraid' }] : ['ADA', 'The list is in my coat. They are searching coats at the barrier.', { cam: 'cu:ADA', mood: 'afraid' }]),
    ],
    choice: {
      ask: 'Thirty-one names, and a guard with cold hands. What do you do with the list?',
      options: [
        { t: 'Read the names out loud. All of them. Here.', fx: (s) => ((s.f.read = true), (s.bond.dahl -= 1), s.bond.pia++), note: 'Half the train is listening. By the ninth name, somebody screams.', after: 'You read the stolen children’s names out loud on the bridge.', to: 'c6_read' },
        { t: 'Keep it hidden, and keep walking.', fx: (s) => (s.f.hidList = true), note: (s) => (s.f.list === 'emil' ? 'Emil buttons his coat to the top.' : 'Your own stitches. They will hold.'), after: 'You carried the list to the border and said nothing.', to: 'c6_last' },
        { t: 'Let it fall into the gorge before they find it.', fx: (s) => ((s.f.dropped = true), s.bond.dahl++), note: 'It takes a long time to fall.', after: 'You let the names fall into the gorge at Halm.', to: 'c6_last' },
      ],
    },
  },
  c6_read: {
    lines: [
      ['ADA', 'Tomas, son of Elena Brod. Lena, daughter of Ruth Adler. Pia, daughter of Marta Lorne.', { cam: 'detail:list', mood: 'stern' }],
      ['MARTA', 'That is me! That is my name!', { cam: 'cu:MARTA', mood: 'shock' }],
      (s) => (s.f.locked ? null : ['DAHL', 'You cannot put that back in the box now, conductor.', { cam: 'cu:DAHL', mood: 'worry' }]),
    ],
    next: 'c6_last',
  },
  c6_last: {
    lines: [
      ['MARTA', 'They are closing the barrier! Please! Somebody!', { cam: 'cu:MARTA', mood: 'afraid', fx: 'whistle' }],
      (s) => (s.f.inTrunk === 'pia' ? ['ADA', 'Eight minutes.', { cam: 'cu:ADA', mood: 'worry' }] : ['PIA', 'Everybody is looking at me.', { cam: 'cu:PIA', mood: 'afraid' }]),
    ],
    choice: {
      ask: 'Eight minutes to six. Who decides for Pia?',
      options: [
        { t: (s) => (s.f.inTrunk === 'pia' ? 'Open the trunk, and ask Pia what she wants.' : 'Kneel down, and ask Pia what she wants.'), fx: (s) => ((s.f.asked6 = true), (s.f.inTrunk = s.f.inTrunk === 'pia' ? 'out' : s.f.inTrunk)), note: 'And then the hard part. You listen.', after: 'On the bridge, you asked Pia what she wanted.', to: go('ask') },
        { t: 'Pick her up and run for the other side.', if: (s) => s.f.inTrunk !== 'pia', fx: (s) => (s.f.ran6 = true), note: 'Forty steps. You counted them eleven years ago.', after: 'You picked Pia up and ran for the border.', to: go('run') },
        { t: 'Say nothing. Let the trunk roll across.', if: (s) => s.f.inTrunk === 'pia', fx: (s) => (s.f.rolled = true), note: 'It has one squeaking wheel.', after: 'You let a magician’s trunk roll over the border.', to: go('trunk') },
        { t: 'Step forward. “Arrest me. I carried all of them.”', fx: (s) => (s.f.own = true), note: 'Every lamp on the bridge turns to you.', after: 'You stepped forward and told them what you did eight years ago.', to: go('own') },
        { t: 'Let her father speak to her first.', if: (s) => !s.f.locked && s.f.inTrunk !== 'pia', fx: (s) => (s.f.father = true), note: 'He takes off his hat.', after: 'You let Dahl speak to Pia.', to: go('father') },
      ],
    },
  },
  c6_stuck: {
    set: 'snow',
    amb: 'hush',
    env: { roll: 0 },
    on: { BRUNO: { x: -0.75, f: 1, pose: 'rest', mood: 'tired' }, ADA: { x: 0.35, f: -1, pose: 'lamp', mood: 'sad' }, PIA: { x: 1.1, f: -1, pose: 'rest', mood: 'calm' } },
    lines: [
      ['BRUNO', "There goes six o'clock, Ada. Listen. They're ringing it in Halm.", { cam: 'wide', mood: 'sad' }],
      ['ADA', "I've never been late before.", { cam: 'cu:ADA', mood: 'sad' }],
      ['PIA', 'You were only late once. That is very good, in eleven years.', { cam: 'cu:PIA', mood: 'warm' }],
    ],
    next: (s) => ((s.f.out = 12), 'e12_' + version(s)),
  },
};
const next = (n) => (s) => `e${n}_${version(s)}`;
const pia = { x: 0.2, f: 1, pose: 'rest', mood: 'worry' };
const scene = (n, on, lines) => (module.exports['c6_o' + n] = { set: 'bridge', amb: 'station', env: { roll: 0 }, on, lines, next: next(n) });
const M = { x: 0.95, f: -1, pose: 'plead', mood: 'sad' };

scene(1, (s) => ({ ADA: { x: -0.7, f: 1, pose: 'rest', mood: 'warm' }, PIA: pia, MARTA: M }), [
  (s) => (s.f.asked6 ? ['PIA', 'I want to know what her voice sounds like.', { cam: 'cu:PIA', mood: 'worry' }] : ['ADA', 'Thirty-eight. Thirty-nine. Forty.', { cam: 'cu:ADA', mood: 'afraid' }]),
  ['MARTA', 'Hello. I have been practising what to say for eight years, and I have forgotten all of it.', { cam: 'cu:MARTA', mood: 'sad' }],
  ['PIA', "That's all right. Your coat only has six buttons.", { cam: 'two:PIA,MARTA', mood: 'warm', fx: 'lullaby' }],
]);
scene(2, (s) => ({ EMIL: { x: -1.0, f: 1, pose: 'rest', mood: 'warm' }, ADA: { x: 0.0, f: -1, pose: 'reach', mood: 'afraid' }, PIA: { ...pia, x: 0.6 }, MARTA: { ...M, x: 1.35 } }), [
  ['EMIL', 'Inspector! It was me! I took her from the school. I would do it again!', { cam: 'cu:EMIL', mood: 'stern', fx: 'whistle' }],
  ['ADA', 'Emil, no! Get over the line!', { cam: 'cu:ADA', mood: 'afraid' }],
  ['EMIL', 'Go on, Ada. For once, I am the one holding the door.', { cam: 'two:EMIL,ADA', mood: 'warm' }],
]);
scene(3, (s) => ({ ADA: { x: -0.7, f: 1, pose: 'rest', mood: 'sad' }, PIA: pia, MARTA: M }), [
  ['MARTA', 'Where is he? The man who found me. He promised he would bring her himself.', { cam: 'cu:MARTA', mood: 'worry' }],
  ['ADA', 'He cleared the line. He was my brother.', { cam: 'cu:ADA', mood: 'sad' }],
  ['PIA', 'He is right behind us. He said so. So I am going to say it too.', { cam: 'cu:PIA', mood: 'sad', fx: 'lullaby' }],
]);
scene(4, (s) => ({ ...(s.f.locked ? { JANEK: { x: -1.2, f: 1, pose: 'rest', mood: 'sad' } } : { DAHL: { x: -1.2, f: 1, pose: 'rest', mood: 'sad' } }), ADA: { x: -0.35, f: -1, pose: 'rest', mood: 'stern' }, PIA: { ...pia, x: 0.45 }, MARTA: { ...M, x: 1.15 } }), [
  ['ADA', 'My name is Ada Brandt. It is in the logbook. I drove the extra carriage. Thirty-one of them.', { cam: 'cu:ADA', mood: 'stern' }],
  (s) => (s.f.locked ? ['JANEK', 'Miss, I have to write that down. Please talk slowly. Very, very slowly.', { cam: 'cu:JANEK', mood: 'sad' }] : ['DAHL', 'Then every man here must listen to you, and nobody is watching the barrier. You have thought about this.', { cam: 'cu:DAHL', mood: 'shock' }]),
  ['ADA', 'Pia. Walk. Count it for me.', { cam: 'two:ADA,PIA', mood: 'warm' }],
  ['PIA', 'One. Two. Three. Four.', { cam: 'cu:PIA', mood: 'sad', fx: 'lullaby' }],
]);
scene(5, (s) => ({ ADA: { x: -0.7, f: 1, pose: 'rest', mood: 'shock' }, PIA: pia, MARTA: M }), [
  ['MARTA', 'Your engine. Why is it still moving?', { cam: 'cu:MARTA', mood: 'afraid', fx: 'whistle' }],
  ['ADA', 'He is still holding the valve. If he lets go here, she takes the bridge with her.', { cam: 'cu:ADA', mood: 'shock' }],
  ['PIA', 'He is waving. He has your lamp.', { cam: 'cu:PIA', mood: 'sad' }],
  ['ADA', 'Bruno! There is soup!', { cam: 'med:ADA', mood: 'afraid', pose: 'raise', fx: 'boom' }],
]);
scene(6, (s) => ({ DAHL: { x: -0.6, f: 1, pose: 'rest', mood: 'sad' }, PIA: { ...pia, x: 0.15, f: -1 }, MARTA: { ...M, x: 1.3 } }), [
  ['DAHL', 'Little bird. I told you something that was not true, and I told it to you every year on your birthday.', { cam: 'cu:DAHL', mood: 'sad' }],
  ['PIA', 'Is she really mine?', { cam: 'cu:PIA', mood: 'worry' }],
  ['DAHL', 'She always was. I was only minding you. Go on. I will not look, so you can run.', { cam: 'two:DAHL,PIA', mood: 'warm' }],
]);
scene(7, (s) => ({ DAHL: { x: -0.85, f: 1, pose: 'rest', mood: 'worry' }, PIA: { ...pia, x: 0.05 }, MARTA: { ...M, x: 0.95, mood: 'stern', pose: 'rest' } }), [
  ['PIA', 'I want both. Nobody said I could not have both.', { cam: 'cu:PIA', mood: 'stern' }],
  ['MARTA', 'He is the Office. He signed the paper.', { cam: 'cu:MARTA', mood: 'angry' }],
  ['DAHL', 'Yes. I did. I have left my badge on the rail, Mrs Lorne. You may say anything to me that you like. I will still be there tomorrow.', { cam: 'cu:DAHL', mood: 'sad' }],
]);
scene(8, (s) => ({ DAHL: { x: -0.7, f: 1, pose: 'rest', mood: 'shock' }, PIA: { ...pia, x: 0.1, f: -1 }, MARTA: { ...M, x: 1.3 } }), [
  ['PIA', "I don't know that lady. I know you.", { cam: 'cu:PIA', mood: 'sad' }],
  ['MARTA', 'Pia! Please! Let me just...', { cam: 'cu:MARTA', mood: 'afraid' }],
  ['DAHL', 'Come, little bird. Your feet are cold.', { cam: 'cu:DAHL', mood: 'sad' }],
]);
scene(9, (s) => ({ DAHL: { x: -0.5, f: 1, pose: 'reach', mood: 'stern' }, PIA: { ...pia, x: 0.15, mood: 'afraid', pose: 'reach' }, MARTA: { ...M, x: 1.35, mood: 'afraid', pose: 'reach' } }), [
  ['DAHL', 'I asked nicely. I asked nicely all night.', { cam: 'cu:DAHL', mood: 'angry' }],
  ['PIA', 'Let go! You are hurting my arm! Papa!', { cam: 'cu:PIA', mood: 'afraid', fx: 'whistle' }],
  ['MARTA', 'I am here! I am right here!', { cam: 'cu:MARTA', mood: 'afraid', fx: 'boom' }],
]);
scene(10, (s) => ({ ADA: { x: -0.5, f: 1, pose: 'rest', mood: 'shock' }, PIA: { ...pia, x: 0.15, f: -1 }, MARTA: { ...M, x: 1.35 } }), [
  ['PIA', 'Everybody here lost me once. You are the only one who held on.', { cam: 'cu:PIA', mood: 'calm' }],
  ['ADA', 'Pia, I live on a train.', { cam: 'cu:ADA', mood: 'shock' }],
  ['PIA', 'I know. I counted the beds. There is room.', { cam: 'two:ADA,PIA', mood: 'warm', fx: 'lullaby' }],
]);
scene(11, (s) => ({ ADA: { x: -0.75, f: 1, pose: 'plead', mood: 'shock' }, PIA: { ...pia, x: 0.4 }, MARTA: { ...M, x: 1.4 } }), [
  ['PIA', 'You all want me to say your name.', { cam: 'cu:PIA', mood: 'calm' }],
  ['ADA', 'Pia, come back from the edge of the platform.', { cam: 'cu:ADA', mood: 'afraid' }],
  ['PIA', 'Count to sixty-one. Then you can look for me.', { cam: 'cu:PIA', mood: 'sad' }],
]);
Object.assign(module.exports, require('./endings'));
