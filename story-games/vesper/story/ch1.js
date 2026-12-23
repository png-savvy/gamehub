'use strict';
// Chapter 1: The Last Train. Karrow Station, 11:25 at night. Where the trunk rides, what the logbook says and whether
// Emil keeps his case all come back later.
const board = {
  ask: 'Emil wants you to smuggle Pia over the border. What do you do?',
  options: [
    {
      t: 'Write them in the logbook, like any passenger.',
      fx: (s) => ((s.f.logged = true), s.bond.emil--),
      note: 'Anna Brandt, age nine. It is in the book now.',
      after: 'You wrote Pia into the logbook under a false name.',
      to: 'c1_logged',
    },
    {
      t: 'Let them on, and write nothing down.',
      fx: (s) => ((s.f.offbook = true), s.bond.emil++),
      note: 'Eleven years, and the first lie in the book is a blank line.',
      after: 'You let them aboard and left the logbook blank.',
      to: 'c1_offbook',
    },
    {
      t: 'Refuse. He has cost you enough.',
      fx: (s) => ((s.f.refused = true), (s.bond.emil -= 2)),
      note: 'Emil nods. He expected it.',
      after: 'You refused your brother, and he left the girl with you anyway.',
      to: 'c1_refused',
    },
  ],
};

module.exports = {
  c1_open: {
    ch: 0,
    set: 'platform',
    amb: 'station',
    env: { roll: 0 },
    on: { ADA: { x: -0.75, f: 1, pose: 'lamp', mood: 'calm' }, BRUNO: { x: 0.75, f: -1, pose: 'speak', mood: 'worry' } },
    lines: [
      ['BRUNO', "Last train out, Ada. At six in the morning they close the border, and it won't open again.", { cam: 'wide', mood: 'worry' }],
      ['ADA', "Then we'll be across by six. I've never been late.", { cam: 'med:ADA' }],
      ['BRUNO', "The Office is on our platform. Secret police, two of them. They're looking under children's hats.", { cam: 'cu:BRUNO', mood: 'worry' }],
      ['ADA', 'Whatever they lost, it is not on my train. Go and light your fire.', { cam: 'cu:ADA', mood: 'stern' }],
    ],
    next: 'c1_emil',
  },
  c1_trunk: {
    set: 'platform',
    amb: 'station',
    on: { ADA: { x: -1.05, f: 1, pose: 'rest', mood: 'worry' }, ODILE: { x: 0.35, f: -1, pose: 'speak', mood: 'sly' } },
    env: { roll: 0, trunk: 1 },
    lines: [
      ['ODILE', 'You there, with the lantern! My trunk rides with me.', { cam: 'wide', fx: 'thud' }],
      ['ADA', 'Madame, it is bigger than your compartment. Large luggage goes in the baggage car.', { cam: 'med:ADA', mood: 'stern' }],
      ['ODILE', "I was a stage magician for thirty years. A man vanished in this trunk every night, and nobody ever found him. It's all I have left of him.", { cam: 'med:ODILE', mood: 'sad', pose: 'show' }],
    ],
    choice: {
      ask: 'A magician’s vanishing trunk. Where does it ride?',
      options: [
        {
          t: 'In the baggage car. Rules are rules.',
          fx: (s) => ((s.f.trunkFar = true), s.bond.odile--),
          note: 'The trunk goes to the back of the train.',
          after: "You sent Odile's trunk to the baggage car.",
          to: 'c1_trunk_far',
        },
        {
          t: 'In her compartment. Just this once.',
          fx: (s) => ((s.f.trunkNear = true), s.bond.odile++, (s.late += 2)),
          note: 'It takes two porters and two minutes.',
          after: 'You bent a rule and let Odile keep her trunk beside her.',
          to: 'c1_trunk_near',
        },
      ],
    },
  },
  c1_trunk_far: {
    lines: [
      ['ODILE', 'You must be very safe, dear. And very lonely.', { cam: 'cu:ODILE', mood: 'sad' }],
      ['ADA', 'Compartment Eight, madame. Mind the step.', { cam: 'cu:ADA', mood: 'stern' }],
    ],
    next: 'c1_whistle',
  },
  c1_trunk_near: {
    lines: [
      ['ADA', "Compartment Eight. If anyone asks, it's a hat box.", { cam: 'med:ADA', mood: 'sly' }],
      ['ODILE', 'You have a kind face, dear. You should let it out more often.', { cam: 'cu:ODILE', mood: 'warm' }],
    ],
    next: 'c1_whistle',
  },
  c1_emil: {
    set: 'platform',
    amb: 'station',
    env: { roll: 0, steam: 1 },
    on: { ADA: { x: -0.9, f: 1, pose: 'lamp', mood: 'calm' }, EMIL: { x: 0.95, f: -1, pose: 'pockets', mood: 'warm' }, PIA: { x: 1.5, f: -1, pose: 'rest', mood: 'calm', z: 0.12 } },
    lines: [
      ['EMIL', 'Hello, Ada.', { cam: 'wide', fx: 'steam', mood: 'worry' }],
      ['ADA', 'Six years. My own brother, and not one letter.', { cam: 'cu:ADA', mood: 'angry' }],
      ['EMIL', 'Be angry with me tomorrow. Tonight I need you to hide somebody.', { cam: 'med:EMIL', mood: 'sad', pose: 'plead' }],
      ['EMIL', "This is Pia. She's nine. Her mother is waiting for her in Halm, on the other side of the border.", { cam: 'two:EMIL,PIA', mood: 'warm', pose: 'show' }],
      ['PIA', 'Your coat has nine buttons. One of them is different.', { cam: 'cu:PIA', mood: 'calm' }],
      ['ADA', "Most people don't notice that.", { cam: 'med:ADA', mood: 'shock' }],
      ['PIA', "I notice everything. It's annoying for people.", { cam: 'cu:PIA', mood: 'calm' }],
      ['EMIL', "If she's still in this country at six o'clock, her mother never sees her again.", { cam: 'cu:EMIL', mood: 'sad' }],
      ['ADA', 'These papers say Anna Brandt. That is our name. You forged them.', { cam: 'detail:papers', mood: 'angry', fx: 'paper' }],
      ['EMIL', "I had to. It's Pia the Office is looking for.", { cam: 'cu:EMIL', mood: 'worry' }],
      ['ADA', 'The secret police are hunting a child? Why?', { cam: 'cu:ADA', mood: 'shock' }],
      ['EMIL', "I'll tell you on the train. If they find her here, they'll take all three of us.", { cam: 'two:ADA,EMIL', mood: 'worry', pose: 'speak' }],
    ],
    look: {
      ask: 'Something is wrong here. Look closer.',
      spots: [
        { id: 'neck', t: "The girl's collar", clue: 'Pia wears a string around her neck. An old brass button hangs from it, worn smooth.' },
        { id: 'shoes', t: 'Her shoes', clue: "Black shoes, almost new. The buckles carry the crest of the Officers' School." },
        { id: 'hands', t: "Emil's hands", clue: "Ink on his fingers, and they're shaking. You have never seen your brother's hands shake." },
        { id: 'papers', t: 'The papers', clue: 'The stamp is perfect. But it is dated last Sunday, and the passport office is closed on Sundays.' },
        { id: 'far', t: 'The far end of the platform', clue: "Two men in grey coats. They are lifting every child's hat to see the face." },
      ],
      then: 'c1_board',
    },
  },
  c1_board: {
    lines: [
      (s) => (s.saw.papers ? ['ADA', 'This stamp is from a Sunday. The office is closed on Sundays.', { cam: 'med:ADA', mood: 'stern' }] : null),
      (s) => (s.saw.papers ? ['EMIL', "I was in a hurry. Nobody reads the date. Only you'd read the date.", { cam: 'cu:EMIL', mood: 'worry' }] : null),
      ['EMIL', 'Ada. Please. They are ten carriages away.', { cam: 'two:ADA,EMIL', mood: 'afraid', pose: 'plead' }],
    ],
    choice: {
      ask: board.ask,
      options: [
        ...board.options,
        {
          t: "Ask why she wears Officers' School shoes.",
          if: (s) => s.saw.shoes,
          fx: (s) => ((s.f.askedShoes = true), (s.late += 1)),
          note: 'Somebody was paying attention.',
          after: "You spotted the Officers' School crest on Pia's shoes.",
          to: 'c1_shoes',
        },
      ],
    },
  },
  c1_shoes: {
    lines: [
      ['ADA', "Those are Officers' School shoes. You can't buy those.", { cam: 'med:ADA', mood: 'stern', pose: 'point' }],
      ['PIA', 'They pinch. Papa says I will grow into them.', { cam: 'cu:PIA', mood: 'sad' }],
      ['ADA', 'Papa?', { cam: 'cu:ADA', mood: 'shock' }],
      ['EMIL', "On the train, Ada. I'll tell you everything on the train.", { cam: 'cu:EMIL', mood: 'afraid' }],
    ],
    choice: board,
  },
  c1_logged: {
    lines: [
      ['ADA', "Compartment Seven. Anna Brandt and her uncle. It's in the book now.", { cam: 'med:ADA', mood: 'stern', pose: 'show', fx: 'paper' }],
      ['EMIL', 'In the book? Ada, they read the book.', { cam: 'cu:EMIL', mood: 'afraid' }],
      ['ADA', "If it isn't in the book, it isn't on my train.", { cam: 'cu:ADA', mood: 'stern' }],
      ['EMIL', "Then get her inside. I'll give the grey coats something else to look at.", { cam: 'med:EMIL', mood: 'worry' }],
    ],
    next: 'c1_trunk',
  },
  c1_offbook: {
    lines: [
      ['ADA', 'Compartment Seven. Pull down the blind. You were never here.', { cam: 'med:ADA', mood: 'worry' }],
      ['EMIL', 'You just broke a rule.', { cam: 'cu:EMIL', mood: 'warm' }],
      ['ADA', 'Get on the train, Emil.', { cam: 'cu:ADA', mood: 'stern' }],
      ['EMIL', "Take her in. I'll give the grey coats something else to look at.", { cam: 'med:EMIL', mood: 'worry' }],
    ],
    next: 'c1_trunk',
  },
  c1_refused: {
    lines: [
      ['ADA', 'No. The last time you ran, the Office kept me for three days. Not again.', { cam: 'med:ADA', mood: 'angry' }],
      ['EMIL', 'Then not me. Just her.', { cam: 'cu:EMIL', mood: 'sad' }],
      ['EMIL', "She likes her toast cut in triangles. She doesn't like the dark. Pia, go with Ada. She's much better than I am.", { cam: 'two:EMIL,PIA', mood: 'sad', pose: 'show' }],
      ['PIA', 'Are you coming?', { cam: 'cu:PIA', mood: 'afraid' }],
      ['EMIL', "I'm right behind you.", { cam: 'cu:EMIL', mood: 'sad' }],
    ],
    next: 'c1_trunk',
  },
  c1_whistle: {
    set: 'platform',
    amb: 'station',
    env: { roll: 0.05, steam: 1, door: 1 },
    on: { ADA: { x: -1.5, f: 1, pose: 'lamp', mood: 'worry', y: 0.28, z: -0.75 }, DAHL: { x: 0.85, f: -1, pose: 'behind', mood: 'calm' }, JANEK: { x: 1.65, f: -1, pose: 'point', mood: 'angry', z: -0.15 } },
    lines: [
      ['JANEK', 'Stop that train! By order of the Office!', { cam: 'wide', mood: 'angry', fx: 'whistle' }],
      ['DAHL', "Don't shout, Corporal. It's a train, not a dog.", { cam: 'two:DAHL,JANEK', mood: 'calm' }],
      ['DAHL', 'Good evening, conductor. Would you be kind enough to hold the door for us?', { cam: 'cu:DAHL', mood: 'warm' }],
    ],
    choice: {
      ask: 'The Vesper is already rolling, and the inspector is asking you nicely.',
      options: [
        {
          t: 'Hold the train for him.',
          fx: (s) => ((s.f.held = true), (s.late += 6), s.bond.dahl++),
          note: 'The brakes bite. Six minutes gone.',
          after: 'You held the train for Inspector Dahl.',
          to: 'c1_hold',
        },
        {
          t: 'Raise the green lantern and go.',
          fx: (s) => ((s.f.ran = true), s.bond.dahl--),
          note: 'He looked you in the eye, and you left anyway.',
          after: 'You looked at the inspector, raised the lantern and left him running.',
          to: 'c1_go',
        },
      ],
    },
  },
  c1_hold: {
    env: { roll: 0, steam: 1, door: 1 },
    lines: [
      ['ADA', 'Bruno! Hold her!', { cam: 'med:ADA', mood: 'worry', fx: 'brake' }],
      ['DAHL', 'Thank you. Most people make me run.', { cam: 'cu:DAHL', mood: 'warm' }],
    ],
    next: 'c1_run',
  },
  c1_go: {
    env: { roll: 0.3, steam: 1, door: 1 },
    lines: [
      ['ADA', 'Bruno! Take her out!', { cam: 'med:ADA', mood: 'afraid', pose: 'raise', fx: 'whistle' }],
      ['JANEK', 'She saw us! She looked right at us!', { cam: 'med:JANEK', mood: 'shock' }],
      ['DAHL', 'Yes, Corporal. Now you may shout. Run!', { cam: 'cu:DAHL', mood: 'stern' }],
    ],
    next: 'c1_run',
  },
  c1_run: {
    set: 'platform',
    amb: 'rolling',
    env: { roll: 0.45, steam: 1, door: 1 },
    on: { ADA: { x: -0.7, f: 1, pose: 'reach', mood: 'afraid', y: 0.28, z: -0.75 }, EMIL: { x: 0.55, f: -1, pose: 'reach', mood: 'afraid', run: 1 } },
    lines: [['EMIL', 'Ada! Your hand!', { cam: 'two:ADA,EMIL', mood: 'afraid', fx: 'whistle' }]],
    action: {
      kind: 'pull',
      label: 'Pull him aboard!',
      ms: 6500,
      need: 0.55,
      okFx: (s) => (s.f.caseSaved = true),
      failFx: (s) => (s.f.caseLost = true),
      okNote: 'Emil lands on his knees with his case in his arms.',
      failNote: 'You have Emil. His case is on the platform, getting smaller.',
      after: (s) => (s.f.caseSaved ? 'You pulled Emil aboard, case and all.' : 'You pulled Emil aboard, but his case fell on the platform.'),
      ok: 'c1_aboard',
      fail: 'c1_aboard_lost',
    },
  },
  c1_aboard: {
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: { ADA: { x: -0.5, f: 1, pose: 'rest', mood: 'tired' }, EMIL: { x: 0.5, f: -1, pose: 'rest', mood: 'warm' } },
    lines: [
      ['EMIL', 'You still have a grip like a blacksmith.', { cam: 'two:ADA,EMIL', mood: 'warm' }],
      ['ADA', "You still can't be on time. Compartment Seven. Go to her.", { cam: 'cu:ADA', mood: 'stern', pose: 'point' }],
    ],
    next: 'c1_dahl',
  },
  c1_aboard_lost: {
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: { ADA: { x: -0.5, f: 1, pose: 'rest', mood: 'tired' }, EMIL: { x: 0.5, f: -1, pose: 'plead', mood: 'shock' } },
    lines: [
      ['EMIL', 'My case! The case is on the platform!', { cam: 'med:EMIL', mood: 'shock' }],
      ['ADA', "You're alive. Be grateful.", { cam: 'cu:ADA', mood: 'tired' }],
      ['EMIL', "You don't understand. The letter was in it.", { cam: 'cu:EMIL', mood: 'sad' }],
      ['ADA', "Someone's coming. Compartment Seven. Go to her.", { cam: 'med:ADA', mood: 'worry', pose: 'point' }],
    ],
    next: 'c1_dahl',
  },
  c1_dahl: {
    set: 'corridor',
    amb: 'train',
    env: { roll: 1 },
    on: { ADA: { x: -0.65, f: 1, pose: 'rest', mood: 'worry' }, DAHL: { x: 0.55, f: -1, pose: 'behind', mood: 'calm' }, JANEK: { x: 1.4, f: -1, pose: 'rest', mood: 'calm', z: -0.2 } },
    lines: [
      ['DAHL', 'Inspector Dahl, Office of Public Order.', { cam: 'wide', mood: 'calm' }],
      (s) =>
        s.f.held
          ? ['DAHL', "You held the train for me. That was kind. I don't forget kindness.", { cam: 'med:DAHL', mood: 'warm' }]
          : [
              ['DAHL', 'I was waving for some time, conductor.', { cam: 'med:DAHL', mood: 'stern' }],
              ['ADA', 'The steam was very thick, Inspector.', { cam: 'cu:ADA', mood: 'worry' }],
              ['DAHL', 'So it was.', { cam: 'cu:DAHL', mood: 'calm' }],
            ],
      ['ADA', 'The train is full tonight. What are you looking for?', { cam: 'med:ADA', mood: 'calm' }],
      ['DAHL', 'Something small.', { cam: 'cu:DAHL', mood: 'sad', pose: 'show' }],
      ['DAHL', 'This is my daughter. Her name is Pia.', { cam: 'detail:photo', mood: 'sad', fx: 'paper' }],
      ['DAHL', "She's nine. When she is frightened, she counts things. Stairs. Buttons.", { cam: 'cu:DAHL', mood: 'sad' }],
      ['DAHL', "Four days ago, a man took her from her school. He's charming, I'm told. He lies for a living.", { cam: 'med:DAHL', mood: 'stern' }],
      ['DAHL', "He'll have told somebody on this train that she's in danger. That's what he would say, isn't it?", { cam: 'two:ADA,DAHL', mood: 'calm' }],
      ['DAHL', 'Have you seen her, conductor?', { cam: 'cu:DAHL', mood: 'worry' }],
    ],
    choice: {
      ask: 'He is holding out the photograph. His hand is not quite steady.',
      options: [
        {
          t: "“No. I haven't seen her.”",
          fx: (s) => ((s.f.lied = true), s.bond.dahl--),
          note: 'He puts the photograph away very slowly.',
          after: 'You told Dahl you had never seen his daughter.',
          to: 'c2_lied',
        },
        {
          t: '“Yes. Let me bring her to you.”',
          fx: (s) => ((s.f.offered = true), s.bond.dahl++),
          note: 'For a moment, he is not a policeman at all.',
          after: 'You told Dahl his daughter was aboard, and asked him to wait.',
          to: 'c2_offered',
        },
        {
          t: '“Every child looks the same in a winter hat.”',
          fx: (s) => (s.f.dodged = true),
          note: 'It is not a lie. He notices that.',
          after: 'You dodged the question, and Dahl noticed.',
          to: 'c2_dodged',
        },
      ],
    },
  },
};
