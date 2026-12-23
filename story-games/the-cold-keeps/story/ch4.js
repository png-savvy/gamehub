'use strict';
// The Cold Store. The only place it never hunted, the only person it never found, and something under your skin.
const { any, kill, up, human, mate } = require('./who');
module.exports = {
  c4_open: {
    ch: 3, place: 'store', amb: 'store',
    lines: [
      ['NELL', 'The cold store. The door is shut tight, and there is frost on the handle.', { shot: 'storedoor', mood: 'worry' }],
      ['NELL', 'Whale meat on the left. And on the right... those are the other six.', { shot: 'store', mood: 'shock', fx: 'chain' }],
      (s) => (mate(s) ? [mate(s), 'Nell. That one just blinked.', { shot: 'doctor', mood: 'afraid' }] : ['NELL', 'That one just blinked.', { shot: 'doctor', mood: 'afraid' }]),
      ['HALLORAN', 'Close the door, please. You are letting the warm in.', { mood: 'tired' }],
    ],
    look: { ask: 'She is blue to the elbows, and she is alive. Look around you before you touch her.', shot: 'store', spots: ['poster', 'frozen', 'doctor', 'meters', 'lungs'], shots: { poster: 'poster', frozen: 'frozen', doctor: 'doctor', meters: 'meters', lungs: 'lungs' }, then: 'c4_doctor' },
  },
  c4_doctor: {
    lines: [
      ['HALLORAN', 'Three days. I think. I have been counting the drips. Are you real?', { mood: 'tired' }],
      ['NELL', 'We are real. We are going to get you out.', { shot: 'doctor', mood: 'warm' }],
    ],
    choice: {
      ask: 'Dr Halloran is half frozen, and she knows things you do not. What do you do with her?', shot: 'doctor',
      options: [
        { t: 'Warm her up fast. Hot bottles, and rub her hands.', fx: (s) => (s.f.rushed = true), note: 'The colour comes back to her face. She smiles at you. Then she stops.', after: 'You warmed Dr Halloran too fast, and her heart stopped.', to: 'c4_rushed' },
        { t: 'Dry blankets, sugar water, and time.', fx: (s) => (s.f.doctor = true), note: 'It takes half an hour. You do not have half an hour. You do it anyway.', after: 'You brought Dr Halloran back slowly.', to: 'c4_saved' },
        { t: 'Do not trust her. Nobody lives three days in here. Leave her.', fx: (s) => (s.f.abandoned = true), note: 'She does not call after you. Her breath hangs in the air where you were standing.', after: 'You left Dr Halloran in the cold store, alive.', to: 'c4_left' },
      ],
    },
  },
  c4_rushed: { place: 'store', lines: [['NELL', 'No. No, no. She was smiling. She was getting better!', { shot: 'doctordead', mood: 'shock' }]], next: 'c4_hand' },
  c4_left: { place: 'store', lines: [['HALLORAN', 'I would have done the same. It was the wrong thing, but I would have done it.', { mood: 'sad', fx: 'door' }]], next: 'c4_hand' },
  c4_saved: {
    place: 'store',
    lines: [
      ['HALLORAN', 'It walked past me. Every night. So close that I could have touched it.', { mood: 'worry' }],
      ['NELL', 'Why did it not take you?', { shot: 'doctor', mood: 'worry' }],
      ['HALLORAN', 'I stopped shivering. I think I just stopped being interesting.', { mood: 'tired' }],
      (s) => (s.f.sent || s.taken ? ['HALLORAN', 'How many of you came in? I can count one less breath than I can count people.', { mood: 'worry' }] : null),
    ],
    next: 'c4_hand',
  },
  c4_hand: {
    place: 'store', amb: 'store',
    lines: [
      ['NELL', 'My glove tore on the door. It is only a scratch.', { shot: 'hand', mood: 'calm' }],
      ['NELL', 'There is something in it. It is under the skin. It is moving toward my wrist.', { shot: 'hand', mood: 'afraid', fx: 'wet' }],
      (s) => (s.f.doctor ? ['HALLORAN', 'That is how it begins. I have seen it four times. They all did something different, and they all did it too fast.', { mood: 'stern' }] : null),
    ],
    choice: {
      ask: 'A grey thread is climbing under the skin of your hand. What do you do?', shot: 'hand',
      options: [
        { t: 'Cut it out, now, before it gets any further.', fx: (s) => ((s.f.hand = 'cut'), (s.f.infected = true)), note: 'You get most of it. It snaps.', after: 'You cut the thread out of your hand, and it broke.', to: 'c4_cut' },
        { t: 'Burn it out with the lighter.', fx: (s) => ((s.f.hand = 'burn'), (s.f.infected = true)), note: 'It likes that. It goes in deeper, and it goes in fast.', after: 'You held a flame to your own hand.', to: 'c4_burn' },
        { t: 'Freeze the hand on the iron pipe first. Then cut.', fx: (s) => ((s.f.hand = 'freeze'), (s.f.maimed = true)), note: 'It slows down. It stops. You do not feel the knife, and that is the worst part.', after: 'You froze your own hand, and then you cut.', to: 'c4_freeze' },
        { t: 'Pack the wound with salt.', if: (s) => s.saw.cellar, fx: (s) => (s.f.hand = 'salt'), note: 'It hurts so much that you see white. Then something dry falls out of your palm.', after: 'You packed the wound with salt.', to: 'c4_salt' },
        { t: 'Pull your glove back on, and tell nobody.', fx: (s) => ((s.f.hand = 'hid'), (s.f.infected = true)), note: 'It has nearly stopped hurting. That is probably good.', after: 'You hid the hand from everyone.', to: 'c4_hid' },
      ],
    },
  },
  c4_cut: { place: 'store', lines: [['NELL', 'Got it. Look at it. It is still trying to get back in.', { shot: 'handcut', mood: 'afraid', fx: 'wet' }]], next: 'c5_open' },
  c4_burn: { place: 'store', lines: [['NELL', 'It is not dying. It is growing!', { shot: 'handburn', mood: 'afraid', fx: 'wet' }]], next: 'c5_open' },
  c4_freeze: { place: 'store', lines: [['NELL', 'Two fingers will not come back. But it came out in one piece. Stiff as wire.', { shot: 'handfreeze', mood: 'tired', fx: 'crunch' }]], next: 'c5_open' },
  c4_salt: { place: 'store', lines: [['NELL', 'It is dead. It dried up like a slug.', { shot: 'handsalt', mood: 'shock' }]], next: 'c5_open' },
  c4_hid: { place: 'store', lines: [(s) => (mate(s) ? [mate(s), 'Is your hand all right?', { mood: 'worry' }] : ['NELL', 'It is fine. It is fine. It is fine.', { shot: 'hand', mood: 'afraid' }]), (s) => (mate(s) ? ['NELL', 'It is fine.', { shot: 'corridor', mood: 'calm' }] : null)], next: 'c5_open' },
};
