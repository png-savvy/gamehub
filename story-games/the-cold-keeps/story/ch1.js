'use strict';
// Landfall. The first question sounds like common sense, and the slip already has the answer.
const { any } = require('./who');
module.exports = {
  c1_open: {
    ch: 0, place: 'out', amb: 'sea',
    lines: [
      ['IDRIS', 'Skarn Island, this is the Halcyon. Eleven men and one doctor, and nobody can pick up a radio?', { shot: 'sea', mood: 'stern' }],
      ['TAM', 'Three days of nothing, skipper. Maybe the set is broken.', { mood: 'worry' }],
      ['IDRIS', 'Then we drop the food, fix the set, and we are home by Friday. Mind the step, it is greasy.', { mood: 'warm' }],
      ['NELL', 'Idris. The lights are on. Where are the people?', { shot: 'jetty', mood: 'worry', fx: 'horn' }],
    ],
    next: 'c1_jetty',
  },
  c1_jetty: {
    place: 'out', amb: 'jetty',
    lines: [
      ['TAM', 'Why is the foghorn going? There is no fog.', { shot: 'jetty', mood: 'worry' }],
      ['IDRIS', 'There is blood on this ladder. Frozen hard. Nell, get your torch out.', { mood: 'stern', shot: 'ladder' }],
    ],
    look: { ask: 'You have time to look at a few things. Choose well.', shot: 'jetty', spots: ['launches', 'tide', 'prints', 'horn'], shots: { launches: 'launches', tide: 'tide', prints: 'prints', horn: 'horn' }, then: 'c1_engine' },
  },
  c1_engine: {
    lines: [
      ['IDRIS', 'We go up together and we look. Nell, she is your engine. What do we do with the boat?', { mood: 'stern' }],
      ['TAM', 'Keep her running! If something is wrong up there, I want to jump in and go.', { mood: 'afraid' }],
    ],
    choice: {
      ask: 'The Halcyon’s engine is hot and ticking. What do you do with the boat?', shot: 'jetty',
      options: [
        { t: 'Leave the engine running, ready to go.', fx: (s) => (s.f.idling = true), note: 'She sits there in the dark, throbbing like a heart.', after: 'You left the Halcyon’s engine running.', to: 'c1_up' },
        { t: 'Shut her down, and let her go cold.', fx: (s) => (s.f.cold = true), note: 'It is suddenly very quiet. You can hear the horn, and the ice.', after: 'You shut the engine down and let the boat go cold.', to: 'c1_up' },
        { t: 'Engine off. Tam stays aboard, warm, with the cabin heater on.', fx: (s) => ((s.f.cold = true), (s.f.tamAboard = true), (s.taken = 'TAM')), note: 'He does not argue. He closes the hatch behind you.', after: 'You left Tam alone on the boat, with the heater on.', to: 'c1_up2' },
      ],
    },
  },
  c1_up: {
    place: 'out', amb: 'jetty',
    lines: [['TAM', 'Stay close, yeah? Everybody stay really close.', { mood: 'afraid' }], ['NELL', 'The door is open. It was opened from the inside.', { shot: 'door', mood: 'worry', fx: 'creak' }]],
    next: 'c2_open',
  },
  c1_up2: {
    place: 'out', amb: 'jetty',
    lines: [['IDRIS', 'He is a boy, Nell. Better he is warm down there than whatever is up here.', { mood: 'warm' }], ['NELL', 'The door is open. It was opened from the inside.', { shot: 'door', mood: 'worry', fx: 'creak' }]],
    next: 'c2_open',
  },
};
