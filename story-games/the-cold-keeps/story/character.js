'use strict';
// Who the players were: read by story/profile.mjs, which explains the four scales and how all of this is used.
// tags: one entry per answer, in the order the answers are written. '' says nothing about anybody.
const tags = {
  c1_engine: ['wary', 'careful', 'heart'],
  c2_tape: ['trust', 'wary careful', 'bold'],
  c2_wet: ['heart bold', 'careful', 'steel'],
  c3_who: ['steel', 'heart trust', 'careful', 'wary'],
  c3_door: ['trust', 'honest wary', 'wary careful'],
  c4_doctor: ['heart bold', 'heart careful', 'steel! wary'],
  c4_hand: ['bold honest', 'bold steel', 'careful', 'careful', 'sly!'],
  c5_bait: ['bold', 'careful', 'careful sly', 'bold! heart'],
  c5_place: ['bold', 'sly', '', 'careful'],
  c5_finish: ['bold', 'steel', 'bold steel', 'sly careful', 'careful', 'heart careful'],
  c5_leave: ['bold', 'careful', 'trust'],
  c6_check: ['trust! heart', 'wary', 'honest', 'steel! sly'],
  c6_warn: ['steel', 'heart bold', 'honest'],
};
// Dr Halloran's notes on the party that came ashore.
const cards = {
  'heart bold': ['Chronic Rescuer', 'Runs toward the screaming. Frostbite likely. I would want them on my shift.'],
  'heart careful': ['Good Bedside Manner', 'Warms people slowly, and never stops halfway. The island hates that.'],
  'heart honest': ['Cannot Bluff', 'Tells the dying the truth, and then sits with them. Exhausting. Necessary.'],
  'heart sly': ['Comforting Liar', 'Says “you will be fine” with a perfectly straight face. I have seen it work better than morphine.'],
  'heart trust': ['Dangerously Warm', 'Lets people stand close. In this place, that is a symptom.'],
  'heart wary': ['Counts Heads', 'Every ten minutes. Then checks that the heads are breathing. Then counts again.'],
  'steel bold': ['No Reverse Gear', 'Would finish the job with one hand missing. Might not notice.'],
  'steel careful': ['Cold Blooded', 'A pulse of fifty, with that noise outside the door. I took it twice.'],
  'steel honest': ['Blunt Instrument', 'Says who cannot be saved, and is usually right. Nobody has ever thanked them.'],
  'steel sly': ['Selective Memory', 'Leaves somebody behind and describes it as a plan.'],
  'steel trust': ['Follows Procedure', 'Gives the order, turns round, and assumes it is done. One day it will not be.'],
  'steel wary': ['Quarantined by Choice', 'Eats alone. Sleeps against the door. Will outlive all of us.'],
  'bold honest': ['Loud in the Dark', 'Shouts what everybody is thinking, in a building where something is listening.'],
  'bold sly': ['Volunteer Bait', 'Has an idea, will not say what it is, and is already outside.'],
  'bold trust': ['Walks on Thin Ice', 'Somebody said it would hold. That was the whole investigation.'],
  'bold wary': ['Strikes First', 'Trusts nothing in this building, and has brought a hammer.'],
  'careful honest': ['Keeps Good Notes', 'Measures twice, and reports the number even when it is bad.'],
  'careful sly': ['Holds Their Breath', 'I looked round and they were gone. I looked again, and they had been there all along.'],
  'careful trust': ['Steady Pulse', 'Waits for the others, and waits well. This is rarer than courage.'],
  'careful wary': ['Reads the Label', 'Would hold a mirror to your mouth before saying hello. I would not be offended.'],
  'honest trust': ['No Secrets, No Locks', 'Says everything and believes everybody. Please do not leave them in charge of a door.'],
  'honest wary': ['Second Opinion', 'Asks the one question only you could answer, and watches your mouth while you do.'],
  'sly trust': ['Keeps One Thing Back', 'Told the others nearly everything. It is the “nearly” I have written down.'],
  'sly wary': ['Shows No Symptoms', 'Says they are fine. Says it a little too quickly. Keep a light on them.'],
};
// Said to the player whose choices come closest to the character's own. Nell is not here: she is the one the players were.
const cast = {
  IDRIS: { is: 'careful trust', says: ['You waited, and you looked, and then you waited some more. I would sail with you.', 'Slow hands. Slow hands get old.', 'You never told anybody to hurry. I noticed that.'] },
  TAM: { is: 'heart bold', says: ["You'd come back for me. I'd bet the boat on it.", 'That was mad. That was completely mad. Do it again.', "You're the sort who gives away their dry socks. It's going to kill you."] },
  HALLORAN: { is: 'honest steel', says: ["You say what you see, and you don't dress it up. I would enjoy losing an argument to you.", 'You would lose the hand to save the arm. I have known surgeons who hesitated.', 'Good nerve. Cold fingers. You would have made a fair doctor.'] },
  MARRACK: { is: 'wary sly', says: ["You don't trust this tape. Good. I wouldn't either.", 'Lock the door. No, the other one. You already had, hadn’t you?', 'If you can hear this, you checked who was behind you first. Keep doing that.'] },
};
const words = { tie: 'the torch', late: ['Not Examined', 'Came ashore late, and left no record. There was breath on the mirror, so probably alive.'] };
module.exports = { tags, cards, cast, words };
