'use strict';
// What comes at the players between their plans: Dahl at the door, Pia taken, the button, the snow.
const { ADA, EMIL, PIA, DAHL, JANEK, BRUNO, ODILE, row, scene, more, is } = require('./say');
const { onward } = require('./route');

// The secret in the middle of the story: Ada carried these children herself.
const button = [
  PIA('My button is the same as yours. Look. I keep it on a string.', 'detail:button calm lullaby'),
  ADA('Where did you get that?', 'shock'),
  PIA('I always had it. I was holding it when I was a baby.', 'calm'),
];
const secret = {
  ask: 'That button came off your coat, eight years ago. You know exactly how she got it. What do you tell her?',
  options: [
    { t: 'The truth: “I was the conductor of the train that took you away.”', tag: 'honest!', fx: (s) => ((s.f.button = 1), (s.f.truth = 1), (s.bond.pia += 2)), note: 'She does not let go of your sleeve.', after: 'You told Pia that you were on the train that took her away.', to: 't_truth' },
    { t: 'A lie: “They make a lot of these buttons.”', tag: 'sly careful', fx: (s) => ((s.f.button = 1), (s.bond.pia -= 1)), note: 'She looks at your coat. She looks at the empty thread.', after: 'You lied to Pia about the button.', to: 't_lie' },
    { t: 'Cut a second button off your coat, and give it to her.', tag: 'heart', fx: (s) => ((s.f.button = 1), (s.f.second = 1), (s.bond.pia += 1)), note: 'Now she has two.', after: 'You gave Pia another button from your coat.', to: 't_give' },
  ],
};
module.exports = {
  t_button: scene('night7', row('PIA:calm', 'ADA:tired'), button, { choice: secret }),
  r_button: scene('woods', row('PIA:calm', 'ADA:tired'), button, { choice: secret }),
  t_truth: more([
    ADA('They put thirty-one babies on my train. They told me you were orphans. You would not stop crying, so I held you.', 'med sad'),
    PIA('And I pulled off your button.', 'calm'),
    ADA('I wrote down every name. I hid the list in the baggage car, and I never told anybody.', 'sad'),
    PIA('You are telling me.', 'warm'),
  ], { next: onward }),
  t_lie: more([
    PIA('You have a thread there, with no button on it.', 'calm'),
    ADA('Thirty-one babies. I even kept a list of their names. In the baggage car.', 'med sad'),
    PIA('I did not ask about babies.', 'worry'),
  ], { next: onward }),
  t_give: more([
    PIA('Now I have two. What is this one for?', 'warm'),
    ADA('The first one, you took. This one, I am giving you. I was on that train, Pia.', 'med sad'),
    ADA('There were thirty-one of you. I hid a list of the names in the baggage car.', 'sad'),
  ], { next: onward }),

  // ---------- somebody is at the door ----------
  k_door: scene('night7', (s) => row('PIA:afraid', 'ADA:afraid', is.emil(s) && 'EMIL:afraid'), [
    ADA('Somebody is coming.', 'wide afraid step'),
    PIA('It is Papa. I know his feet.', 'afraid knock'),
  ], {
    choice: {
      ask: 'Inspector Dahl is outside Compartment Seven, and he is trying the handle. What do you do?',
      options: [
        { t: 'Hide Pia behind the wall.', tag: 'careful', fx: () => {}, note: 'There is a gap behind the seat. It is just big enough.', after: 'You hid Pia behind the wall.', to: 'k_hide' },
        { t: 'Hold the door shut.', tag: 'bold steel', fx: () => {}, note: 'You put your whole back into it.', after: 'You held the door against Inspector Dahl.', to: 'k_brace' },
        { t: 'Open the door, and say: “Good evening.”', tag: 'honest! bold', fx: (s) => ((s.f.taken = 1), (s.bond.dahl += 1)), note: 'He was ready to break it down. Now he does not know what to do with his foot.', after: 'You opened the door, and let Dahl find Pia.', to: 'k_open' },
      ],
    },
  }),
  k_hide: scene('hide', { PIA: { x: 0, f: 1, pose: 'ears', mood: 'afraid' }, DAHL: { x: 2.2, f: -1, pose: 'behind', mood: 'stern', z: -1.45 } }, [], {
    action: {
      kind: 'still', label: 'Do not make a sound!', play: 'hush', ms: 8000, need: 0.55, tail: 5000,
      stakes: ['He hears her', 'He walks away'],
      okFx: (s) => (s.heat = 0), failFx: (s) => (s.f.taken = 1),
      okNote: 'His steps go away down the corridor.', failNote: 'He knocks on the wall, very softly.',
      after: (s) => (s.f.taken ? 'Dahl heard Pia breathing behind the wall.' : 'Pia stayed silent, and Dahl walked past her.'),
      ok: onward, fail: 'k_found',
    },
  }),
  k_brace: {
    lines: [],
    set: 'compartment', on: { ADA: { x: -0.5, f: 1, mood: 'afraid' }, DAHL: { x: 0.9, f: -1, mood: 'angry' } },
    action: {
      kind: 'pull', label: 'Hold the door!', play: 'brace', ms: 7000, need: 0.55, tail: 4600,
      stakes: ['He gets in', 'He gives up'],
      okFx: (s) => (s.heat = 0), failFx: (s) => (s.f.taken = 1),
      okNote: 'The lock clicks. On the other side, somebody kicks the wall.', failNote: 'The door comes in, and Inspector Dahl comes with it.',
      after: (s) => (s.f.taken ? 'Dahl broke down the door, and took Pia.' : 'You held the door, and Dahl gave up.'),
      ok: onward, fail: 'k_found',
    },
  },
  k_found: scene('night7', row('PIA:sad', 'DAHL:tired'), [DAHL('There you are. You are cold. Take my coat.', 'wide tired'), PIA('Hello, Papa.', 'sad')], { do: (s) => (s.f.emil === 'here' ? (s.f.emil = 'cuffed') : 0), next: onward }),
  k_open: scene('night7', row('PIA:worry', 'ADA:calm', 'DAHL:shock'), [DAHL('You are just giving her to me?', 'wide shock'), ADA('No. I am tired of whispering.', 'calm'), DAHL('Come along, Pia.', 'stern')], { do: (s) => (s.f.emil === 'here' ? (s.f.emil = 'cuffed') : 0), next: onward }),

  // ---------- he has her ----------
  x_taken: scene('corridor', (s) => row('PIA:sad', 'DAHL:warm', 'ADA:worry', is.emil(s) && 'EMIL:angry'), [
    DAHL('Pia. You are safe now. We are going home.', 'wide warm door'),
    (s) => is.emil(s)
      ? [EMIL('He is not her father! They stole her from a woman in prison! Her name is Marta!', 'angry'), DAHL('Lock this man in the baggage car.', 'stern')]
      : PIA('Emil says that I have a mother. She is called Marta, and she is waiting at the border.', 'sad'),
    ADA('Is that true, Inspector?', 'shock'),
    DAHL('Good night, conductor.', 'stern'),
  ], { do: (s) => ((s.f.told = 1), (s.f.wasEmil = s.f.emil)), next: 'x_ask' }),
  x_ask: scene('corridor', { ADA: { x: 0, f: 1, mood: 'worry', pose: 'lamp' } }, [
    (s) => (s.f.wasEmil === 'here' || (s.f.sold && !s.f.freed) ? ADA('Dahl has Pia in Compartment One. My brother is locked in the baggage car.', 'wide worry') : ADA('Dahl has Pia in Compartment One. There is one door, and he is sitting in front of it.', 'wide worry')),
    ADA('And her mother is waiting on that bridge for nobody.', 'med sad'),
  ], {
    do: (s) => (s.f.emil === 'here' ? (s.f.emil = 'cuffed') : 0),
    choice: {
      ask: 'Inspector Dahl has Pia. What do you do?',
      options: [
        { t: 'Steal her back while he sleeps.', tag: 'careful sly', fx: () => {}, note: 'You take off your shoes.', after: 'You crept into Dahl’s compartment in your socks.', to: 'x_sneak' },
        { t: 'Free Emil, and let him make a mess.', if: (s) => s.f.emil === 'cuffed', tag: 'trust bold', fx: (s) => ((s.f.emil = 'here'), (s.f.taken = 0), (s.heat = 2)), note: 'It is the only thing he was ever good at.', after: 'You let your brother out, and he made a very big mess.', to: 'x_mess' },
        { t: 'Pull the emergency brake.', tag: 'bold!', fx: (s) => ((s.f.taken = 0), (s.f.strand = 1)), note: 'The whole train falls over at once.', after: 'You pulled the emergency brake, and ran into the snow with Pia.', to: 'x_brake' },
        { t: 'Do your job. Punch the tickets.', tag: 'steel! careful', fx: () => {}, note: 'Click. Click. Click.', after: 'You went back to punching tickets.', to: 'e_job0' },
      ],
    },
  }),
  x_sneak: scene('night7', { ADA: { x: -1.6, f: 1, mood: 'afraid' }, PIA: { x: 0.3, f: -1, mood: 'sad' }, DAHL: { x: 1.25, f: -1, mood: 'tired', pose: 'rest' } }, [], {
    action: {
      kind: 'still', label: 'Tiptoe!', play: 'sneak', ms: 7500, need: 0.6, tail: 4600,
      stakes: ['He wakes up', 'You get her out'],
      okFx: (s) => ((s.f.taken = 0), (s.heat = 1)), failFx: (s) => (s.f.locked = 1),
      okNote: 'He is still snoring. He says her name in his sleep.', failNote: 'The floor says: CREAK.',
      after: (s) => (s.f.locked ? 'Dahl woke up, and handcuffed you to a pipe.' : 'You stole Pia back while Dahl was snoring.'),
      ok: 'x_out', fail: 'x_pipe',
    },
  }),
  x_out: scene('corridor', row('PIA:warm', 'ADA:tired'), [PIA('You are not wearing any shoes.', 'wide warm'), ADA('No. Now run.', 'tired')], { next: onward }),
  x_pipe: scene('van', { ADA: { x: 0, f: 1, mood: 'tired', pose: 'reach' } }, [ADA('Handcuffed to a pipe. On my own train.', 'wide tired')], { next: 'x_key' }),
  x_key: scene('van', row('PIA:sly', 'ADA:shock'), [PIA('Papa keeps the key in his left pocket. I counted his pockets.', 'wide sly door'), ADA('You stole the key from a policeman?', 'shock'), PIA('He was asleep. You should have waited longer.', 'calm')], { do: (s) => { s.f.taken = 0; s.heat = 2; s.late += 4; s.n = Math.min(4, s.n + 1); }, next: onward }),
  x_mess: scene('corridor', row('EMIL:warm', 'PIA:warm', 'ADA:shock'), [
    EMIL('Fire! Fire in the corridor! Everybody out! Bring your soup!', 'wide warm boom'),
    ADA('There is no fire!', 'shock'),
    EMIL('No. But there is Pia.', 'sly'),
    (s) => s.f.sold && ADA('I called the police on you, Emil. I am sorry.', 'sad'),
    (s) => s.f.sold && EMIL('I know. I was there.', 'warm'),
  ], { next: onward }),
  x_brake: scene('woods', row('PIA:shock', 'ADA:afraid'), [ADA('Run! Into the trees!', 'wide afraid brake'), PIA('You broke your own train!', 'shock'), ADA('It needed a rest.', 'tired')], { next: onward }),

  // ---------- snow on the line ----------
  d_drift: scene('snow', (s) => row('ADA:worry:lamp', 'BRUNO:stern', !s.f.taken && 'PIA:calm'), [
    BRUNO('Snow on the line, Ada. A wall of it. Four metres high.', 'wide worry brake'),
    ADA('How far is the border?', 'worry'),
    BRUNO('Three kilometres. And they close it in one hour.', 'stern'),
  ], {
    do: (s) => (s.time = 1740),
    choice: {
      ask: 'A wall of snow is blocking the train. What do you do?',
      options: [
        { t: 'Drive straight through it.', tag: 'bold!', fx: () => {}, note: 'Bruno spits on his hands.', after: 'You told Bruno to drive straight into the snow.', to: 'd_ram' },
        { t: 'Get everybody out, and dig.', tag: 'careful trust', fx: (s) => (s.late += 12), note: 'Forty passengers, nine shovels, and a soup ladle.', after: 'You dug the train out by hand.', to: 'd_dig' },
        { t: 'Leave the train, and walk with Pia.', if: (s) => !s.f.taken, tag: 'bold wary', fx: (s) => (s.f.strand = 1), note: 'You take the lantern.', after: 'You left the train, and walked into the forest.', to: 'd_walk' },
        { t: 'Stay here. Lock the doors, and let the whole world come to us.', if: (s) => !!s.f.crowd && !s.f.taken, tag: 'steel trust', fx: () => {}, note: 'The baker is already building a wall out of suitcases.', after: 'You turned the train into a castle.', to: 'e_castle' },
      ],
    },
  }),
  d_ram: scene('snow', row('ADA:afraid', 'BRUNO:stern'), [], {
    env: { roll: 0, fire: 1 },
    action: {
      kind: 'still', label: 'Hold the steam!', play: 'ram', ms: 7500, need: 0.5, tail: 6200,
      stakes: ['The engine breaks', 'You break through'],
      okFx: (s) => (s.f.rammed = 1), failFx: (s) => ((s.f.broken = 1), (s.late += 6)),
      okNote: 'There was a wall of snow. Now there is not.', failNote: 'You are through. The engine sounds very ill.',
      after: (s) => (s.f.rammed ? 'You drove the train straight through a wall of snow.' : 'You broke through the snow, and broke the engine too.'),
      ok: onward, fail: onward,
    },
  }),
  d_dig: scene('snow', (s) => ({ ADA: { x: -0.75, f: 1, mood: 'tired' }, ODILE: { x: 0.25, f: 1, mood: 'tired', z: 0.25 }, ...(is.ally(s) ? { JANEK: { x: 1.35, f: 1, mood: 'tired' } } : is.pal(s) ? { DAHL: { x: 1.35, f: 1, mood: 'tired' } } : {}) }), [ODILE('I have been sawn in half, darling, and this is worse.', 'med tired')], { beat: { play: 'digging', ms: 6000 }, next: onward }),
  d_walk: scene('woods', (s) => row('PIA:calm', 'ADA:worry:lamp', is.emil(s) && 'EMIL:tired'), [PIA('How many steps is three kilometres?', 'wide calm'), ADA('Four thousand.', 'worry'), PIA('Good. I will count them.', 'warm')], { next: onward }),
};
