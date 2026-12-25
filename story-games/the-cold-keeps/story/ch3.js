'use strict';
// Night Shift. Somebody has to see to the generator. Whoever goes there alone does not come back alone.
const { any, kill, up, human, NAME } = require('./who');
const other = (s) => (human(s, 'IDRIS') ? 'IDRIS' : human(s, 'TAM') ? 'TAM' : null);
module.exports = {
  c3_open: {
    ch: 2, place: 'in', amb: 'corridor',
    lines: [
      ['NELL', 'The lights are dropping. That is the generator. It is starving, or something is lying on it.', { shot: 'corridor', mood: 'worry', fx: 'flicker' }],
      (s) => (s.f.idling ? ['NELL', 'Listen. The Halcyon. Her engine just stopped.', { shot: 'window', mood: 'shock', fx: 'crunch' }] : null),
      (s) => (s.f.tamAboard ? ['TAM', 'Hello? It is me. I got lonely.', { shot: 'TAM_in', mood: 'calm', fx: 'door' }] : null),
      (s) => (s.f.tamAboard && human(s, 'IDRIS') ? ['IDRIS', 'I told you to stay on the boat, boy.', { mood: 'stern' }] : null),
      (s) => (s.f.tamAboard ? ['TAM', 'Three days of nothing, skipper. Maybe the set is broken.', { shot: 'TAM_in', mood: 'calm' }] : null),
    ],
    next: (s) => (other(s) ? 'c3_who' : 'c3_alone'),
  },
  c3_who: {
    lines: [
      (s) => [other(s), 'The generator is in the hut across the yard. It has run hot for three days with nobody to look after it.', { shot: 'genhut', mood: 'worry' }],
      ['NELL', 'If it dies, we lose the lights. And whatever they were keeping frozen starts to thaw.', { shot: 'genhut', mood: 'stern' }],
    ],
    choice: {
      ask: 'The generator is failing. Who goes out to it?', shot: 'genhut',
      options: [
        { t: (s) => `Send ${NAME[other(s)]}. One person is quick and quiet.`, fx: (s) => ((s.f.sent = other(s)), (s.f.double = !!s.taken), (s.taken = s.taken || other(s)), s.f.double && s.f.sent !== s.taken && kill(s, s.f.sent)), note: 'You watch the torch cross the yard. It goes in. It stays in.', after: 'You sent one person alone to the generator.', to: (s) => (s.dead[s.f.sent] ? 'c3_lost' : 'c3_back') },
        { t: 'Everybody goes, together.', fx: (s) => (s.f.together = true), note: 'Shoulder to shoulder across the yard. You can feel each other breathing.', after: 'You all went to the generator together.', to: 'c3_nest' },
        { t: 'Nobody. Pull the main switch, and let it go cold.', fx: (s) => (s.f.dark = true), note: 'The lights die, one after another, all the way down the corridor.', after: 'You killed the power, and sent nobody.', to: 'c3_dark' },
        { t: 'Nobody. Leave it running, and stay away from it.', fx: (s) => (s.f.left = true), note: 'It coughs, and it catches, and it runs on.', after: 'You left the generator running and kept your distance.', to: 'c3_left' },
      ],
    },
  },
  c3_alone: { place: 'in', lines: [['NELL', 'Just me, then. I am not going near that thing. Let it run.', { shot: 'genhut', mood: 'afraid' }]], next: (s) => ((s.f.left = true), 'c4_open') },
  c3_dark: { place: 'in', amb: 'dark', lines: [(s) => [other(s), 'Now I cannot see my own hand.', { shot: 'dark', mood: 'afraid', fx: 'powerdown' }], ['NELL', 'Listen. Something in the hut has woken up. It sounds disappointed.', { shot: 'genhut', mood: 'afraid', fx: 'growl' }]], next: 'c4_open' },
  c3_left: { place: 'in', lines: [(s) => [other(s), 'Do you see that? The snow on the hut roof has all melted. And it is moving.', { shot: 'genhut', mood: 'worry' }], ['NELL', 'It is asleep on the engine. Let it sleep.', { shot: 'genhut', mood: 'stern', fx: 'growl' }]], next: 'c4_open' },
  c3_lost: { place: 'in', lines: [['NELL', 'The torch is still on. It is lying in the snow. Nobody is holding it.', { shot: 'genhut', mood: 'shock', fx: 'crunch' }], ['TAM', 'Stay close, yeah? Everybody stay really close.', { shot: 'TAM_in', mood: 'calm' }]], next: 'c3_door' },
  c3_back: {
    place: 'in', amb: 'corridor',
    lines: [
      (s) => (s.f.sent === 'IDRIS' ? ['IDRIS', 'All done. It was only dirty fuel. It is nice and warm in there.', { mood: 'warm', fx: 'door' }] : ['TAM', 'All done. It was only dirty fuel. It is nice and warm in there.', { mood: 'warm', fx: 'door' }]),
      ['NELL', 'You were gone forty minutes. Your collar is all ice.', { shot: 'corridor', mood: 'worry' }],
      (s) => (s.f.sent === 'IDRIS' ? ['IDRIS', 'Mind the step, it is greasy.', { mood: 'warm' }] : ['TAM', 'Stay close, yeah? Everybody stay really close.', { mood: 'calm' }]),
    ],
    next: 'c3_door',
  },
  c3_door: {
    lines: [(s) => [s.taken || 'TAM', 'Shall we go in and get warm?', { mood: 'calm' }]],
    choice: {
      ask: (s) => `${NAME[s.taken]} is standing very close to you. What do you do?`, shot: (s) => s.taken + '_in',
      options: [
        { t: 'Go on together. You are safer in a group.', fx: (s) => (s.f.trusted = true), note: 'A cold hand takes yours in the dark.', after: (s) => `You let ${NAME[s.f.was || s.taken]} walk behind you.`, to: 'c3_on' },
        { t: 'Ask a question that only they could answer.', fx: (s) => (s.f.asked = true), note: 'You make it sound like a joke.', after: 'You asked a question, and listened to the answer.', to: 'c3_ask' },
        { t: 'Hold up a cold mirror, and ask them to breathe on it.', if: (s) => s.saw.prints || s.saw.poster || s.saw.cook || s.f.wool, fx: (s) => (s.f.mirror = true), note: 'The glass stays perfectly clear.', after: 'You held up a mirror, and it stayed clear.', to: 'c3_mirror' },
      ],
    },
  },
  c3_on: { place: 'in', lines: [(s) => [s.taken, 'Good. It is so much nicer when we are all together.', { mood: 'warm' }]], next: 'c4_open' },
  c3_ask: {
    place: 'in',
    lines: [
      ['NELL', 'What did you tell me about your mother, on the crossing?', { shot: 'corridor', mood: 'calm' }],
      (s) => [s.taken, s.taken === 'IDRIS' ? 'Eleven men and one doctor, and nobody can pick up a radio?' : 'Why is the foghorn going? There is no fog.', { mood: 'calm' }],
      ['NELL', 'You said that already. You said it exactly like that.', { shot: 'corridor', mood: 'shock', fx: 'growl' }],
    ],
    next: 'c3_shut',
  },
  c3_mirror: { place: 'in', lines: [['NELL', 'You are not breathing.', { shot: (s) => s.taken + '_in', mood: 'shock' }], (s) => [s.taken, 'No. I kept forgetting to.', { mood: 'calm', fx: 'growl' }]], next: 'c3_shut' },
  c3_shut: {
    place: 'in', amb: 'dark',
    lines: [['NELL', 'Shut the door! Shut it, shut it!', { shot: 'taken', mood: 'afraid', fx: 'burst' }]],
    action: {
      kind: 'pull', label: 'Get the door shut!', ms: 6500, stakes: ['It gets in', 'You shut it out'], need: 0.55, shot: 'taken',
      okFx: (s) => ((s.f.was = s.taken), kill(s, s.taken)), failFx: (s) => (s.f.was = s.taken),
      okNote: 'The door closes on four fingers. They keep moving for a while.', failNote: 'It is much stronger than the person it is wearing.',
      after: 'You saw what was wearing your friend.', ok: 'c3_safe', fail: 'e_company',
    },
  },
  c3_safe: { place: 'in', lines: [['NELL', 'That was not him. Not for the last hour. That was never him.', { shot: 'fingers', mood: 'sad', fx: 'wet' }]], next: 'c4_open' },
  c3_nest: {
    place: 'in', amb: 'nest',
    lines: [
      ['NELL', 'Do not go in. Look at the engine. Look what is wrapped around it.', { shot: 'nest', mood: 'shock', fx: 'wet' }],
      (s) => [other(s), 'That is Petersen. And that is his brother. They are... it is using them.', { shot: 'nest', mood: 'afraid' }],
      ['NELL', 'It is asleep. It is keeping warm. Back away. Slowly.', { shot: 'nest', mood: 'afraid', fx: 'growl' }],
    ],
    action: {
      kind: 'still', label: 'Back away without a sound.', ms: 8000, stakes: ['It hears you', 'You get away'], need: 0.72, shot: 'nest',
      okFx: (s) => (s.f.sawNest = true), failFx: (s) => ((s.f.sawNest = true), kill(s, other(s))),
      okNote: 'Five steps. Ten steps. The snow has never sounded so loud.', failNote: 'An arm comes out of the dark. It is much too long.',
      after: 'You saw it sleeping, wrapped around the hot engine.', ok: 'c3_out', fail: 'c3_grab',
    },
  },
  c3_out: { place: 'in', lines: [(s) => [other(s), 'All of us together, standing that close. It smelled us. I swear it did.', { mood: 'afraid' }], ['NELL', 'No. It turned toward us when we bunched up. When we stood apart, it lost us.', { shot: 'genhut', mood: 'worry' }]], next: 'c4_open' },
  c3_grab: { place: 'in', lines: [['NELL', 'It pulled him in. There was no scream. Just the engine.', { shot: 'nest', mood: 'shock', fx: 'crunch' }]], next: 'c4_open' },
};
