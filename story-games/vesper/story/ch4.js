'use strict';
// Chapter 4: The Dining Car. Corporal Janek wavers, and Inspector Dahl lays his cards on the table.
const dining = { ADA: { x: -0.95, f: 1, pose: 'rest', mood: 'worry', sit: 1 }, DAHL: { x: 0.95, f: -1, pose: 'rest', mood: 'calm', sit: 1 } };
module.exports = {
  c4_open: {
    ch: 3,
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: { ADA: { x: -0.65, f: 1, pose: 'rest', mood: 'worry' }, JANEK: { x: 0.6, f: -1, pose: 'rest', mood: 'worry' } },
    lines: [
      ['JANEK', 'Miss? The inspector asks if you would have supper with him. He said please.', { cam: 'two:ADA,JANEK', mood: 'worry' }],
      ['ADA', 'Does he usually say please?', { cam: 'cu:ADA', mood: 'stern' }],
      (s) => (s.f.janekKnows
        ? [['JANEK', 'No, miss. Miss... that sound I heard before. That was not the pipes.', { cam: 'cu:JANEK', mood: 'afraid' }], ['ADA', 'Then why did you say it was?', { cam: 'cu:ADA', mood: 'worry' }], ['JANEK', 'I have a little sister. She hides in cupboards too.', { cam: 'cu:JANEK', mood: 'sad' }]]
        : [['JANEK', 'No, miss. I joined to catch thieves. Tonight I looked under forty children’s hats.', { cam: 'cu:JANEK', mood: 'sad' }]]),
    ],
    choice: {
      ask: 'You are alone with Corporal Janek. What do you say to him?',
      options: [
        { t: 'Ask him straight out: “Help us.”', fx: (s) => (s.f.janekKnows ? (s.f.ally = true) : (s.bond.dahl--, (s.f.janekScared = true))), note: (s) => (s.f.janekKnows ? 'He was only waiting for somebody to ask.' : 'He looks at the floor. He has not made up his mind.'), after: (s) => (s.f.ally ? 'You asked Janek for help, and he gave it.' : 'You asked Janek for help before he was ready, and he told Dahl.'), to: (s) => (s.f.ally ? 'c4_ally' : 'c4_scared') },
        { t: 'Say nothing. He has enough trouble.', fx: () => {}, note: 'He holds the door for you.', after: 'You kept Corporal Janek out of it.', to: 'c4_quiet' },
        { t: 'Show him the orders with his name on them.', if: (s) => s.saw.crate, fx: (s) => (s.f.ally = true), note: 'He reads it twice. Then he folds it very small.', after: 'You showed Janek that the Office meant to blame him for everything.', to: 'c4_orders' },
      ],
    },
  },
  c4_ally: { lines: [['JANEK', "I can't do much, miss. But I can be slow. I'm very good at being slow.", { cam: 'cu:JANEK', mood: 'warm' }], ['ADA', 'Tonight that might be the best thing anyone does.', { cam: 'cu:ADA', mood: 'warm' }]], next: 'c4_supper' },
  c4_scared: { lines: [['JANEK', "You shouldn't have said that to me, miss. Now I have to tell him you asked.", { cam: 'cu:JANEK', mood: 'afraid' }], ['ADA', 'Do you?', { cam: 'cu:ADA', mood: 'sad' }], ['JANEK', 'I always have, before.', { cam: 'cu:JANEK', mood: 'sad' }]], next: 'c4_supper' },
  c4_quiet: { lines: [['ADA', 'Tell him I will come. And eat something, Corporal. You look about twelve.', { cam: 'med:ADA', mood: 'warm' }], ['JANEK', 'Nineteen, miss.', { cam: 'cu:JANEK', mood: 'worry' }]], next: 'c4_supper' },
  c4_orders: { lines: [['JANEK', '“The corporal signs the report alone.” That is me. I am the corporal.', { cam: 'cu:JANEK', mood: 'shock' }], ['ADA', 'They needed somebody to blame. They picked the one who says sorry.', { cam: 'cu:ADA', mood: 'sad' }], ['JANEK', 'Then I am not sorry any more. What do you need?', { cam: 'cu:JANEK', mood: 'stern' }]], next: 'c4_supper' },
  c4_supper: {
    set: 'dining',
    amb: 'train_in',
    env: { roll: 1 },
    on: dining,
    lines: [
      ['DAHL', 'I ordered soup for two. I hope that was not rude.', { cam: 'wide', mood: 'warm' }],
      ['ADA', 'What do you want, Inspector?', { cam: 'cu:ADA', mood: 'stern' }],
      ['DAHL', 'My daughter back. After that, some sleep. I have not wanted anything else for four days.', { cam: 'cu:DAHL', mood: 'sad' }],
      ['DAHL', 'I know she is on this train. I could have it taken apart, plank by plank, in the snow. I would rather not be that man in front of her.', { cam: 'med:DAHL', mood: 'calm' }],
      (s) => (s.saw.glove ? [['ADA', 'You dropped a glove in my baggage car, eight years ago.', { cam: 'cu:ADA', mood: 'stern' }], ['DAHL', 'So that is where it went. She was sick on the other one.', { cam: 'cu:DAHL', mood: 'shock' }]] : null),
      ['DAHL', 'They told me she was an orphan. I signed the paper. There was a second question I ought to have asked, and I have been not asking it for eight years.', { cam: 'cu:DAHL', mood: 'sad' }],
      ['DAHL', 'So. You have something to say to me. Say it, before the soup is cold.', { cam: 'two:ADA,DAHL', mood: 'calm' }],
    ],
    choice: {
      ask: 'For once, he is telling the truth. How do you answer him?',
      options: [
        { t: 'Trust him: “Her mother is alive, and she is waiting at the bridge.”', fx: (s) => ((s.f.trusted = true), (s.late += 2), (s.bond.dahl += s.f.caseSaved ? 3 : 1)), note: (s) => (s.f.caseSaved ? 'You lay the letter beside his plate.' : 'You have nothing to show him. Only your word.'), after: (s) => (s.f.caseSaved ? 'You gave Dahl the letter from the mother he never asked about.' : 'You told Dahl that Pia’s mother was alive, without any proof.'), to: 'c4_trust' },
        { t: 'Trade: the list of names, for one quiet night.', no: (s) => (s.f.list === 'burned' ? 'You burned the list.' : ''), fx: (s) => ((s.f.list = 'dahl'), (s.f.traded = true), s.bond.dahl++, (s.bond.emil -= 1)), note: 'Thirty names for one girl. He puts it in his coat without reading it.', after: 'You traded the list of names to Dahl for a head start.', to: 'c4_trade' },
        { t: 'Trap him: lock the dining car from outside.', fx: (s) => (s.bond.dahl -= 3), note: 'You stand up, and you say you will fetch the salt.', after: 'You left Dahl at the table and tried to lock him in.', to: 'c4_trap' },
        { t: '“Your girl said the school shoes pinch.”', if: (s) => s.f.askedShoes, fx: (s) => ((s.f.shoesTold = true), (s.bond.dahl += 2)), note: 'He laughs, and then he covers his face.', after: 'You told Dahl one small true thing about his daughter.', to: 'c4_shoes' },
      ],
    },
  },
  c4_trust: {
    lines: [
      (s) => (s.f.caseSaved
        ? [['DAHL', '“Tell her I never let go. They had to open my hands.”', { cam: 'detail:letter', mood: 'sad', fx: 'paper' }], ['DAHL', 'I have interrogated people for twenty years. This woman is not lying.', { cam: 'cu:DAHL', mood: 'sad' }]]
        : [['DAHL', 'I would like that to be a lie. You are not good at lies, conductor.', { cam: 'cu:DAHL', mood: 'sad' }], ['ADA', 'I had a letter. It is lying on the platform at Karrow.', { cam: 'cu:ADA', mood: 'sad' }]]),
      ['ADA', 'What will you do?', { cam: 'cu:ADA', mood: 'worry' }],
      ['DAHL', "I don't know. I have never not known before. It is very unpleasant.", { cam: 'med:DAHL', mood: 'tired' }],
    ],
    next: 'c4_toast',
  },
  c4_trade: {
    lines: [
      ['DAHL', 'You understand what the Office does with a list like this.', { cam: 'cu:DAHL', mood: 'stern' }],
      ['ADA', 'I understand there is a child on my train.', { cam: 'cu:ADA', mood: 'sad' }],
      ['DAHL', 'Then I will finish my soup slowly. I will be at the bridge, conductor. So will you.', { cam: 'med:DAHL', mood: 'calm' }],
    ],
    next: 'c4_toast',
  },
  c4_shoes: {
    lines: [
      ['DAHL', 'I told her she would grow into them. She has told me every day that her feet are not listening.', { cam: 'cu:DAHL', mood: 'warm' }],
      ['ADA', 'She is safe. She is warm. She corrected my buttons.', { cam: 'cu:ADA', mood: 'warm' }],
      ['DAHL', 'Then you do know her. Thank you.', { cam: 'cu:DAHL', mood: 'sad' }],
    ],
    next: 'c4_toast',
  },
  c4_trap: {
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: { ADA: { x: -0.55, f: 1, pose: 'reach', mood: 'afraid' }, DAHL: { x: 0.75, f: -1, pose: 'reach', mood: 'angry' } },
    lines: [['DAHL', 'Conductor! Open this door!', { cam: 'two:ADA,DAHL', mood: 'angry', fx: 'knock' }]],
    action: {
      kind: 'pull', label: 'Hold the door shut!', ms: 6500, need: 0.6,
      okFx: (s) => (s.f.locked = true), failFx: (s) => (s.f.burst = true),
      okNote: 'The bolt goes home. Dahl is locked in with two bowls of soup.', failNote: 'The door flies open. He is not angry. That is worse.',
      after: (s) => (s.f.locked ? 'You locked Inspector Dahl in the dining car.' : 'You could not hold the door, and Dahl walked out.'),
      ok: 'c4_locked', fail: 'c4_burst',
    },
  },
  c4_locked: {
    on: { ADA: { x: -0.55, f: 1, pose: 'rest', mood: 'tired' }, EMIL: { x: 0.6, f: -1, pose: 'rest', mood: 'shock' } },
    lines: [['EMIL', 'Did you just lock up the secret police?', { cam: 'two:ADA,EMIL', mood: 'shock' }], ['ADA', 'He was between me and the timetable.', { cam: 'cu:ADA', mood: 'stern' }]],
    next: 'c5_open',
  },
  c4_burst: {
    on: { ADA: { x: -0.65, f: 1, pose: 'rest', mood: 'afraid' }, DAHL: { x: 0.55, f: -1, pose: 'behind', mood: 'stern' } },
    lines: [['DAHL', 'I had asked them to bring you the good bread.', { cam: 'cu:DAHL', mood: 'sad' }], ['DAHL', 'You will not find me polite again tonight.', { cam: 'med:DAHL', mood: 'stern' }]],
    next: 'c5_open',
  },
  c4_toast: {
    set: 'compartment',
    amb: 'train_in',
    env: { roll: 1 },
    on: { PIA: { x: -1.15, f: 1, pose: 'rest', mood: 'calm', sit: 1 }, ADA: { x: -0.1, f: -1, pose: 'rest', mood: 'tired' }, EMIL: { x: 0.85, f: -1, pose: 'rest', mood: 'worry' } },
    lines: [
      ['ADA', 'The dining car sent something for Compartment Seven.', { cam: 'wide', mood: 'tired', fx: 'knock' }],
      ['PIA', "It's cut in triangles.", { cam: 'detail:toast', mood: 'calm', fx: 'lullaby' }],
      ['EMIL', 'So he knows exactly where she is.', { cam: 'cu:EMIL', mood: 'afraid' }],
      ['PIA', 'He always knew where I was hiding. He just waited.', { cam: 'cu:PIA', mood: 'sad' }],
    ],
    next: 'c5_open',
  },
};
