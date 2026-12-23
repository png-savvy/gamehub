'use strict';
// Chapter 2: Compartment Seven. Two men both say they are saving Pia. Ends on Ada's button.
const corridor = { ADA: { x: -0.65, f: 1, pose: 'rest', mood: 'worry' }, DAHL: { x: 0.55, f: -1, pose: 'behind', mood: 'calm' }, JANEK: { x: 1.4, f: -1, pose: 'rest', mood: 'calm', z: -0.2 } };
const still = {
  kind: 'still',
  label: "Don't make a sound.",
  ms: 9000,
  need: 0.75,
  okFx: (s) => (s.f.unseen = true),
  failFx: (s) => (s.f.janekKnows = true),
  okNote: 'The footsteps move on.',
  failNote: 'A tiny sound. Corporal Janek turns his head.',
  after: (s) => (s.f.unseen ? 'Nobody made a sound, and Pia stayed hidden.' : 'Janek heard Pia. He looked at you, and said nothing.'),
  ok: 'c2_clear',
  fail: 'c2_heard',
};
const asked = (s) =>
  s.f.logged
    ? [
        ['DAHL', 'Your logbook says Anna Brandt, age nine, Compartment Seven. I would like to meet Anna.', { cam: 'med:DAHL', mood: 'calm' }],
        ['EMIL', 'She is in the washroom. She had the station sausage.', { cam: 'cu:EMIL', mood: 'worry' }],
        ['DAHL', 'Poor Anna.', { cam: 'cu:DAHL', mood: 'stern' }],
      ]
    : [
        ['DAHL', 'Your logbook has forty-one passengers, conductor. My corporal counted forty-two tickets.', { cam: 'med:DAHL', mood: 'calm' }],
        ['ADA', 'Then your corporal should count again.', { cam: 'cu:ADA', mood: 'stern' }],
        ['JANEK', 'I did count again, miss. Sorry.', { cam: 'cu:JANEK', mood: 'worry' }],
      ];

module.exports = {
  c2_lied: {
    ch: 1,
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: corridor,
    lines: [
      ['DAHL', "That's a pity. You would remember her, I think. People do.", { cam: 'cu:DAHL', mood: 'sad' }],
      ['ADA', "I'll keep my eyes open, Inspector.", { cam: 'cu:ADA', mood: 'worry' }],
    ],
    next: 'c2_doors',
  },
  c2_offered: {
    ch: 1,
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: corridor,
    lines: [
      ['DAHL', 'She is here? She is well?', { cam: 'cu:DAHL', mood: 'shock' }],
      ['ADA', "She's asleep. If your men kick in a door, she'll be frightened of doors for the rest of her life. Give me a little time.", { cam: 'med:ADA', mood: 'stern' }],
      ['DAHL', "You have a quarter of an hour. I've waited four days. I can wait for that.", { cam: 'med:DAHL', mood: 'sad' }],
    ],
    next: 'c2_doors',
  },
  c2_dodged: {
    ch: 1,
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: corridor,
    lines: [
      ['DAHL', "Mine doesn't. But that was a careful answer.", { cam: 'cu:DAHL', mood: 'calm' }],
      ['ADA', "I'm a careful woman, Inspector.", { cam: 'cu:ADA', mood: 'calm' }],
    ],
    next: 'c2_doors',
  },
  c2_doors: {
    lines: [
      ['DAHL', 'Corporal Janek will start at the back of the train. Fourteen doors, I believe.', { cam: 'two:DAHL,JANEK', mood: 'calm' }],
      ['JANEK', 'Sorry for the trouble, miss.', { cam: 'cu:JANEK', mood: 'worry' }],
      ['DAHL', 'I would rather my daughter came to me than was dragged. Think about that, while you walk.', { cam: 'cu:DAHL', mood: 'sad' }],
    ],
    next: 'c2_room',
  },
  c2_room: {
    set: 'compartment',
    amb: 'train_in',
    env: { roll: 1 },
    on: { ADA: { x: -0.05, f: 1, pose: 'rest', mood: 'angry' }, EMIL: { x: 0.85, f: -1, pose: 'rest', mood: 'worry' }, PIA: { x: -1.15, f: 1, pose: 'rest', mood: 'calm', sit: 1 } },
    lines: [
      ['ADA', "She's his daughter.", { cam: 'wide', mood: 'angry', fx: 'door' }],
      ['EMIL', 'Keep your voice down.', { cam: 'cu:EMIL', mood: 'worry' }],
      ['ADA', "There is an inspector of the Office on my train, with her photograph. You stole a policeman's child!", { cam: 'med:ADA', mood: 'angry', pose: 'point' }],
      ['EMIL', 'Pia. Cover your ears and count to a hundred.', { cam: 'med:EMIL', mood: 'worry' }],
      ['PIA', 'I can hear through hands.', { cam: 'cu:PIA', mood: 'calm' }],
      ['EMIL', 'Then count loudly.', { cam: 'cu:EMIL', mood: 'warm' }],
      ['PIA', 'One. Two. Three. Four.', { cam: 'cu:PIA', mood: 'calm', pose: 'ears' }],
      ['EMIL', "She isn't his. He raised her. That's not the same thing.", { cam: 'two:ADA,EMIL', mood: 'stern' }],
      ['EMIL', 'Nine years ago her mother was in prison, for printing a newspaper. She had the baby there. And one night the Office took the baby away, and gave her to one of their own.', { cam: 'cu:EMIL', mood: 'sad' }],
      ['ADA', 'Who told you that?', { cam: 'cu:ADA', mood: 'worry' }],
      ['EMIL', "Her mother did. She's standing on the platform in Halm right now. She's been waiting for this train for a very long time.", { cam: 'med:EMIL', mood: 'warm', pose: 'speak' }],
      (s) =>
        s.f.caseSaved
          ? [
              ['EMIL', 'Here. This is her letter. Read the end.', { cam: 'med:EMIL', mood: 'worry', pose: 'show', fx: 'paper' }],
              ['ADA', 'Tell her I never let go. They had to open my hands.', { cam: 'detail:letter', mood: 'sad' }],
            ]
          : [
              ['ADA', 'Then show me. One thing. One piece of paper.', { cam: 'cu:ADA', mood: 'stern' }],
              ['EMIL', 'There was a letter. It was in the case.', { cam: 'cu:EMIL', mood: 'sad' }],
              ['ADA', 'Of course it was.', { cam: 'cu:ADA', mood: 'tired' }],
            ],
      ['ADA', 'Does she know any of this?', { cam: 'two:ADA,EMIL', mood: 'worry' }],
      ['EMIL', "She thinks it's a holiday.", { cam: 'cu:EMIL', mood: 'sad' }],
      ['PIA', 'Ninety-nine. A hundred. Is Papa on the train?', { cam: 'cu:PIA', mood: 'worry', pose: 'rest' }],
    ],
    choice: {
      ask: 'Pia is looking straight at you. What do you tell her?',
      options: [
        {
          t: "“Yes. He's here, and he's looking for you.”",
          fx: (s) => ((s.f.toldPia = true), s.bond.pia++, s.bond.emil--),
          note: 'Pia will remember that you told her the truth.',
          after: 'You told Pia the truth: her father was on the train.',
          to: 'c2_truth',
        },
        {
          t: "“No. It's only a ticket inspector.”",
          fx: (s) => ((s.f.liedPia = true), s.bond.pia--),
          note: 'Pia will remember that, too.',
          after: 'You lied to Pia about her father, and she knew.',
          to: 'c2_lie',
        },
        {
          t: '“Do you want him to be?”',
          fx: (s) => ((s.f.askedPia = true), s.bond.pia++),
          note: 'Nobody has asked her what she wants. Not once.',
          after: 'You were the first person to ask Pia what she wanted.',
          to: 'c2_want',
        },
      ],
    },
  },
  c2_truth: {
    lines: [
      ['PIA', 'Is he angry?', { cam: 'cu:PIA', mood: 'worry' }],
      ['ADA', "No. He's worried about you.", { cam: 'cu:ADA', mood: 'warm' }],
      ['PIA', "That's worse. When he worries, he doesn't sleep. He sits outside my door.", { cam: 'cu:PIA', mood: 'sad' }],
      ['EMIL', 'Ada, that was not yours to tell.', { cam: 'cu:EMIL', mood: 'angry' }],
    ],
    next: 'c2_knock',
  },
  c2_lie: {
    lines: [
      ['PIA', 'You blinked twice. People blink twice when they lie.', { cam: 'cu:PIA', mood: 'calm' }],
      ['ADA', 'Pia...', { cam: 'cu:ADA', mood: 'sad' }],
      ['PIA', "It's all right. Everybody is doing it tonight.", { cam: 'cu:PIA', mood: 'sad' }],
    ],
    next: 'c2_knock',
  },
  c2_want: {
    lines: [
      ['PIA', "He cuts my toast in triangles. He sings when he thinks I'm asleep. He sings badly.", { cam: 'cu:PIA', mood: 'warm' }],
      ['PIA', "But he locks the study when I ask about my mother. And Emil doesn't lock anything.", { cam: 'cu:PIA', mood: 'sad' }],
      ['ADA', "That isn't a yes.", { cam: 'cu:ADA', mood: 'warm' }],
      ['PIA', "It isn't a no.", { cam: 'med:PIA', mood: 'calm' }],
    ],
    next: 'c2_knock',
  },
  c2_knock: {
    lines: [
      ['JANEK', 'Compartment Six! Papers, please!', { cam: 'wide', mood: 'stern', fx: 'knock' }],
      ['EMIL', "That's the next door. You said they'd start at the back!", { cam: 'med:EMIL', mood: 'afraid' }],
      ['ADA', 'He said that so I would believe it.', { cam: 'cu:ADA', mood: 'shock' }],
    ],
    choice: {
      ask: 'They will be here in seconds. Where do you hide Pia?',
      options: [
        {
          t: "In Odile's vanishing trunk, in Compartment Eight.",
          no: (s) => (s.f.trunkFar ? 'You sent the trunk to the baggage car.' : ''),
          fx: (s) => ((s.f.hid = 'trunk'), s.bond.odile++),
          note: 'Thirty years on the stage. Nobody ever found the man.',
          after: "You hid Pia in the vanishing trunk you'd let Odile keep.",
          to: 'c2_trunk',
        },
        {
          t: 'In the linen locker, at the end of the corridor.',
          fx: (s) => (s.f.hid = 'linen'),
          note: "It's dark in there. She doesn't like the dark.",
          after: 'You hid Pia in the dark of the linen locker.',
          to: 'c2_linen',
        },
        {
          t: "Nowhere. She's Madame Odile's granddaughter.",
          fx: (s) => (s.f.hid = 'gran'),
          note: 'In plain sight. If Dahl himself looks in, it is over.',
          after: "You hid Pia in plain sight, as Odile's granddaughter.",
          to: 'c2_gran',
        },
      ],
    },
  },
  c2_trunk: {
    set: 'compartment',
    amb: 'train_in',
    env: { roll: 1, trunk: 1 },
    on: { ODILE: { x: -0.95, f: 1, pose: 'show', mood: 'sly' }, PIA: { x: 0.0, f: -1, pose: 'rest', mood: 'worry' }, ADA: { x: 0.95, f: -1, pose: 'rest', mood: 'worry' } },
    lines: [
      ['ODILE', 'A vanishing? At my age? How wonderful. In you go, small person.', { cam: 'wide', mood: 'warm' }],
      ['PIA', 'What if I sneeze?', { cam: 'cu:PIA', mood: 'worry' }],
      ['ODILE', "Then the trick is ruined, and I'll be furious. Breathe through the little stars.", { cam: 'cu:ODILE', mood: 'sly' }],
    ],
    next: 'c2_search',
  },
  c2_linen: {
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: { ADA: { x: -0.35, f: 1, pose: 'speak', mood: 'worry' }, PIA: { x: 0.45, f: -1, pose: 'rest', mood: 'afraid' } },
    lines: [
      ['PIA', "It's dark in there.", { cam: 'cu:PIA', mood: 'afraid' }],
      ['ADA', 'Only for a minute. Count it for me.', { cam: 'cu:ADA', mood: 'warm' }],
      ['PIA', "Sixty seconds. If it's sixty-one, I'm coming out.", { cam: 'two:ADA,PIA', mood: 'worry' }],
    ],
    next: 'c2_search',
  },
  c2_gran: {
    set: 'compartment',
    amb: 'train_in',
    env: { roll: 1 },
    on: { ODILE: { x: -1.15, f: 1, pose: 'rest', mood: 'sly', sit: 1 }, PIA: { x: -0.55, f: -1, pose: 'rest', mood: 'worry', z: 0.1 }, ADA: { x: 0.7, f: -1, pose: 'plead', mood: 'worry' } },
    lines: [
      ['ODILE', 'A granddaughter? I never had children. I had doves.', { cam: 'med:ODILE', mood: 'calm' }],
      ['ADA', 'Madame, please.', { cam: 'cu:ADA', mood: 'afraid' }],
      ['ODILE', "Sit up straight, dear. You're called Colette, and you adore me.", { cam: 'cu:ODILE', mood: 'sly' }],
      ['PIA', 'Do I?', { cam: 'cu:PIA', mood: 'calm' }],
      ['ODILE', 'Passionately.', { cam: 'cu:ODILE', mood: 'warm' }],
    ],
    next: 'c2_search',
  },
  c2_search: {
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: { ADA: { x: -0.95, f: 1, pose: 'rest', mood: 'worry' }, EMIL: { x: -1.55, f: 1, pose: 'pockets', mood: 'worry', z: -0.15 }, DAHL: { x: 0.45, f: -1, pose: 'behind', mood: 'calm' }, JANEK: { x: 1.3, f: -1, pose: 'rest', mood: 'worry', z: -0.15 } },
    lines: [
      (s) => (s.f.offered ? ['DAHL', "Forgive me. A quarter of an hour is longer than I remembered. I couldn't sit still.", { cam: 'wide', mood: 'sad' }] : ['DAHL', 'Good evening again. We are moving faster than I thought.', { cam: 'wide', mood: 'calm' }]),
      asked,
      ['DAHL', 'When she was small, she used to hide in my wardrobe. I always pretended I could not find her.', { cam: 'cu:DAHL', mood: 'warm' }],
      ['DAHL', "She always laughed. That's how I found her.", { cam: 'cu:DAHL', mood: 'sad' }],
    ],
    next: 'c2_hide',
  },
  c2_hide: {
    set: 'hide',
    amb: 'hush',
    env: (s) => ({ roll: 1, holes: s.f.hid === 'trunk' ? 'stars' : s.f.hid === 'linen' ? 'slats' : 'curtain' }),
    on: { PIA: { x: 0, f: 1, pose: 'rest', mood: 'afraid' }, DAHL: { x: 1.6, f: -1, pose: 'behind', mood: 'calm', z: -1.6 } },
    lines: [['DAHL', 'Pia? Little bird? Are you hiding?', { cam: 'cu:PIA', mood: 'sad', fx: 'lullaby' }]],
    action: still,
  },
  c2_clear: {
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: corridor,
    lines: [
      ['DAHL', 'Nothing. You run a quiet train, conductor.', { cam: 'med:DAHL', mood: 'sad' }],
      ['DAHL', 'Come, Corporal. We will search the dining car.', { cam: 'two:DAHL,JANEK', mood: 'stern' }],
    ],
    next: 'c2_button',
  },
  c2_heard: {
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: corridor,
    lines: [
      ['DAHL', 'What was that?', { cam: 'cu:DAHL', mood: 'shock' }],
      ['JANEK', 'Just the pipes, sir.', { cam: 'cu:JANEK', mood: 'afraid' }],
      ['DAHL', 'The pipes.', { cam: 'cu:DAHL', mood: 'stern' }],
      ['JANEK', "Yes, sir. It's an old train.", { cam: 'two:ADA,JANEK', mood: 'worry' }],
    ],
    next: 'c2_button',
  },
  c2_button: {
    set: 'compartment',
    amb: 'train_in',
    env: { roll: 1, dim: 1 },
    on: { PIA: { x: -0.45, f: 1, pose: 'rest', mood: 'calm' }, ADA: { x: 0.35, f: -1, pose: 'rest', mood: 'tired' }, EMIL: { x: 1.15, f: -1, pose: 'rest', mood: 'worry', z: -0.2 } },
    lines: [
      ['PIA', "I wasn't scared. I held my button. It helps.", { cam: 'med:PIA', mood: 'calm' }],
      ['ADA', 'What button?', { cam: 'cu:ADA', mood: 'warm' }],
      ['PIA', 'This one. My mother gave it to me before she died. Papa told me.', { cam: 'detail:button', mood: 'calm', fx: 'lullaby' }],
      ['ADA', 'Let me see that.', { cam: 'cu:ADA', mood: 'shock' }],
      ['EMIL', 'Ada? What is it?', { cam: 'cu:EMIL', mood: 'worry' }],
      ['ADA', "This isn't from your mother.", { cam: 'cu:ADA', mood: 'sad' }],
      ['ADA', 'Eight years ago I worked a night with no timetable. One extra carriage. Thirty-one babies. They told me they were orphans.', { cam: 'med:ADA', mood: 'sad' }],
      ['ADA', "One of them wouldn't stop crying. So I held her, all the way over the mountain. She got hold of my coat, and she would not let go.", { cam: 'cu:ADA', mood: 'sad' }],
      ['PIA', "The button that's different.", { cam: 'cu:PIA', mood: 'shock' }],
      ['ADA', "It's mine, Pia. It came off my coat.", { cam: 'two:PIA,ADA', mood: 'sad', pose: 'plead' }],
      ['EMIL', 'Ada. What did you do?', { cam: 'cu:EMIL', mood: 'shock' }],
      ['ADA', 'I kept it on time. It was this train.', { cam: 'cu:ADA', mood: 'sad', fx: 'boom' }],
    ],
    next: 'c3_open',
  },
};
