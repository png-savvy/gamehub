'use strict';
// Eleven Places. The dead, the broken and the unbroken. And a tape from a man who was wrong.
const { any, kill, up, human } = require('./who');
module.exports = {
  c2_open: {
    ch: 1, place: 'in', amb: 'mess',
    lines: [
      ['NELL', 'Eleven places at the table. The food is still on the plates.', { shot: 'mess', mood: 'worry', fx: 'door' }],
      (s) => (human(s, 'TAM') ? ['TAM', 'That is not food.', { mood: 'afraid' }] : ['IDRIS', 'That is not food.', { mood: 'worry' }]),
      ['IDRIS', 'Lord. That is Joss, the cook. I had a drink with him in June.', { shot: 'cook', mood: 'sad', fx: 'wet' }],
      ['NELL', 'Do not touch anything. Just look.', { shot: 'mess', mood: 'stern' }],
    ],
    look: { ask: 'Something did this. What did it break, and what did it leave alone?', shot: 'mess', spots: ['stove', 'player', 'lamps', 'cook', 'cellar'], shots: { stove: 'stove', player: 'player', lamps: 'lamps', cook: 'cook', cellar: 'cellar' }, then: 'c2_tape' },
  },
  c2_tape: {
    place: 'in', amb: 'mess',
    lines: [
      ['NELL', 'There is a tape beside the bed. It says “play me”.', { shot: 'tape', mood: 'calm', fx: 'click' }],
      ['MARRACK', 'This is Chief Marrack. Six of us are left. It came in with the last whale, frozen in the fat. We cut it out. We put it by the stove to look at it.', { shot: 'tape', mood: 'tired' }],
      ['MARRACK', 'I know how it finds us. It hears us. Everyone it took was shouting. So I have told the men: no boots, no talking, no noise at all.', { shot: 'tape', mood: 'afraid' }],
      ['MARRACK', 'It is very quiet in here now. We are all sitting round the stove, holding hands.', { shot: 'tape', mood: 'sad', fx: 'static' }],
    ],
    choice: {
      ask: 'The chief was certain: it hunts by sound. What do you do with that?', shot: 'corridor',
      options: [
        { t: 'Believe him. Boots off, and not one word.', fx: (s) => (s.f.barefoot = true), note: 'The floor is so cold that it burns.', after: 'You believed the tape, and took off your boots.', to: 'c2_quiet' },
        { t: 'Test it. Throw a tin down the corridor, and hide.', fx: (s) => (s.saw.test = 1), note: 'It bounces eleven times. You count every one.', after: 'You tested the chief’s idea before you trusted it.', to: 'c2_test' },
        { t: 'Hurry. Sound or no sound, get this over with.', fx: (s) => (s.f.hurried = true), note: 'Nobody argues with that.', after: 'You did not stop to think about the tape.', to: 'c2_wet' },
      ],
    },
  },
  c2_quiet: { place: 'in', lines: [['IDRIS', 'I cannot feel my toes, Nell.', { mood: 'worry' }], ['NELL', 'Shh.', { shot: 'corridor', mood: 'afraid', fx: 'creak' }]], next: 'c2_wet' },
  c2_test: { place: 'in', lines: [['IDRIS', 'Two minutes. Nothing.', { shot: 'corridor', mood: 'worry', fx: 'tin' }], ['NELL', 'So he was wrong about something.', { shot: 'corridor', mood: 'calm' }]], next: 'c2_wet' },
  c2_wet: {
    place: 'in', amb: 'mess',
    lines: [
      (s) => (up(s, 'TAM') && s.taken !== 'TAM' ? ['TAM', 'I went through the ice at the ladder. I did not want to say. I cannot stop shaking.', { mood: 'afraid' }] : ['IDRIS', 'I went through the ice at the ladder. I did not want to say. I cannot stop shaking.', { mood: 'worry' }]),
      ['NELL', 'You are soaked to the waist. It is nine below in here.', { shot: 'bunk', mood: 'worry' }],
      (s) => (up(s, 'TAM') && s.taken !== 'TAM' ? ['IDRIS', 'There is a small stove in the bunk room, and dry coal. Ten minutes, and he is right again.', { mood: 'stern' }] : ['IDRIS', 'There is a small stove in the bunk room, and dry coal. Give me ten minutes with it.', { mood: 'stern' }]),
    ],
    choice: {
      ask: 'Someone you need is freezing. What do you do?', shot: 'bunk',
      options: [
        { t: 'Light the small stove. Get them warm.', fx: (s) => (s.f.stove = true), note: 'The iron starts to tick. It is the nicest sound you have heard all night.', after: 'You lit a stove in the bunk room.', to: 'c2_stove' },
        { t: 'Strip off the wet clothes. Dry wool, sugar, and no fire.', fx: (s) => (s.f.wool = true), note: 'It is slow, and it is miserable, and it works.', after: 'You dried them with wool and sugar, and lit nothing.', to: 'c2_wool' },
        { t: 'Keep walking. Moving will warm them up.', fx: (s) => (s.f.wetwalk = true), note: 'The trousers have frozen stiff. They knock together at every step.', after: 'You kept a soaked man walking.', to: 'c2_walk' },
      ],
    },
  },
  c2_wool: { place: 'in', lines: [(s) => (human(s, 'TAM') ? ['TAM', 'I look like my gran.', { mood: 'warm' }] : ['IDRIS', 'These are the cook’s trousers. They have fish on them.', { mood: 'warm' }]), ['NELL', 'Better. Come on.', { shot: 'corridor', mood: 'warm', fx: 'flicker' }]], next: 'c3_open' },
  c2_walk: { place: 'in', lines: [(s) => (human(s, 'TAM') ? ['TAM', 'I am fine. My legs are just loud.', { mood: 'tired' }] : ['IDRIS', 'I am fine. My legs are just loud.', { mood: 'tired' }]), ['NELL', 'Keep going. Do not sit down.', { shot: 'corridor', mood: 'worry', fx: 'flicker' }]], next: 'c3_open' },
  c2_stove: {
    place: 'in', amb: 'stove',
    lines: [
      (s) => (human(s, 'TAM') ? ['TAM', 'Oh, that is good. That is so good. I can feel my hands.', { shot: 'bunkfire', mood: 'warm' }] : ['IDRIS', 'Oh, that is good. I can feel my hands again.', { shot: 'bunkfire', mood: 'warm' }]),
      ['NELL', 'Did the wall just move?', { shot: 'bunkfire', mood: 'worry', fx: 'creak' }],
      ['NELL', 'Get away from the stove. Get away from it!', { shot: 'burst', mood: 'afraid', fx: 'burst' }],
    ],
    action: {
      kind: 'still', label: 'Lie flat on the ice. Do not move.', ms: 8500, stakes: ['It notices you', 'It does not look at you'], need: 0.7, shot: 'burst',
      okFx: (s) => kill(s, human(s, 'TAM') ? 'TAM' : 'IDRIS'), failFx: () => {},
      okNote: 'It takes the stove, and the one beside it. It does not look at you.', failNote: 'You try to stand. It turns round.',
      after: 'It came through the wall for the stove, and for whoever stood beside it.', ok: 'c2_after', fail: 'e_warm',
    },
  },
  c2_after: {
    place: 'in', amb: 'mess',
    lines: [
      (s) => (s.dead.TAM ? ['IDRIS', 'He was standing right there. He was smiling.', { shot: 'remains', mood: 'sad', fx: 'wet' }] : ['NELL', 'Idris. Oh, Idris. You were right there.', { shot: 'remains', mood: 'sad', fx: 'wet' }]),
      ['NELL', 'It pulled the stove in half, and it drank the fire. It never even looked at the lamp in my hand.', { shot: 'remains', mood: 'shock' }],
    ],
    next: 'c3_open',
  },
};
