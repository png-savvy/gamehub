'use strict';
// Who the players were: read by story/profile.mjs, which explains the four scales and how all of this is used.
// tags: one entry per answer, in the order the answers are written. '' says nothing about anybody.
const tags = {
  c1_trunk: ['steel careful', 'heart trust'],
  c1_board: ['sly', 'heart bold', 'steel', 'wary'],
  c1_shoes: ['sly', 'heart bold', 'steel'],
  c1_whistle: ['careful', 'bold!'],
  c1_dahl: ['sly bold', 'honest trust', 'sly careful'],
  c2_room: ['honest', 'sly', 'heart'],
  c2_knock: ['trust', 'careful', 'sly bold'],
  c3_list: ['trust', 'wary', 'heart careful'],
  c3_asks: ['honest', 'steel', 'sly'],
  c4_open: ['trust bold', 'careful', 'honest'],
  c4_supper: ['trust!', 'steel sly', 'wary bold', 'heart'],
  c5_open: ['careful', 'bold!', 'steel', 'trust'],
  c5_trunk: ['heart careful', 'steel sly', 'honest bold'],
  c6_names: ['honest! bold', 'careful sly', 'wary'],
  c6_last: ['heart trust', 'bold!', 'sly!', 'honest! bold', 'trust'],
};
// On the train everybody ends up as a file at the Office, and the Office has opinions.
const cards = {
  'heart bold': ['The Smuggler', 'Subject will break any law that stands between a child and a warm coat. Do not leave unattended near a border.'],
  'heart careful': ['The Night Nurse', 'Subject tucks people in and counts them twice. Harmless. Has never once been on our side.'],
  'heart honest': ['The Plain Speaker', 'Subject tells children the truth. This is how it starts.'],
  'heart sly': ['The Magician’s Assistant', 'Subject smiled, held the door, and was hiding somebody behind it the whole time.'],
  'heart trust': ['The Soft Touch', 'Subject lets strangers aboard without a ticket. Subject would do it again. Subject said so.'],
  'heart wary': ['The Guard Dog', 'Subject is gentle with three people, and watches everybody else’s hands.'],
  'steel bold': ['The Locomotive', 'Subject arrives on time, through the wall if necessary.'],
  'steel careful': ['The Timetable', 'Subject puts the train first, the rules second, and everybody’s feelings in the baggage car.'],
  'steel honest': ['The Magistrate', 'Subject will ruin your evening in person, and sign for it.'],
  'steel sly': ['The Informer', 'Subject sold something tonight and has not mentioned it. Recommend promotion.'],
  'steel trust': ['The Loyal Servant', 'Subject follows through and never asks twice. The Office was built by people like this.'],
  'steel wary': ['The Inspector', 'Subject asks to see your ticket, and then the other side of your ticket.'],
  'bold honest': ['The Agitator', 'Subject says true things out loud in public places. Extremely dangerous.'],
  'bold sly': ['The Rooftop Passenger', 'Subject was last seen on top of the dining car, in a borrowed hat, waving.'],
  'bold trust': ['The Runaway', 'Subject jumps onto moving trains and expects a hand to be there. It usually is.'],
  'bold wary': ['The Saboteur', 'Subject locks the door first, and asks who it was afterwards.'],
  'careful honest': ['The Bookkeeper', 'Subject writes everything down, correctly. We have had to burn a building.'],
  'careful sly': ['The False Bottom', 'Subject’s luggage was searched three times. Nothing was found. That is what worries us.'],
  'careful trust': ['The Night Porter', 'Subject waits, holds the lamp, and believes what people say. We did not know there were any left.'],
  'careful wary': ['The Locksmith', 'Subject tries every handle in the corridor before choosing one.'],
  'honest trust': ['The Witness', 'Subject says what happened, and expects others to do the same. Keep away from newspapers.'],
  'honest wary': ['The Cross-Examiner', 'Subject interviewed our inspector. Our inspector is still upset.'],
  'sly trust': ['The Conspirator', 'Subject lies beautifully, for friends, at no charge.'],
  'sly wary': ['The Double Agent', 'Subject has a file on us. It is better than this one.'],
};
// Said to the player whose choices come closest to the character's own.
const cast = {
  ADA: { is: 'heart bold honest', says: ['I have punched a great many tickets. I remember the people who gave up their seat.', 'You would have raised the lantern too. I could use you on this train.'] },
  EMIL: { is: 'bold trust sly', says: ['You would have said yes before I finished asking. I love people like you. I owe most of them money.', 'A plan is only something you tell people so that they get on the train.'] },
  PIA: { is: 'honest trust', says: ["You're easy to read. That's not bad. I'm nine, and I noticed.", "You don't talk to people like they are suitcases."] },
  DAHL: { is: 'steel careful', says: ['You keep good order. The Office would be very pleased with you. I would think about that.', 'I have read a great many files. Yours is tidy. The tidy ones worry me.'] },
  JANEK: { is: 'careful heart trust', says: ['Sorry. I only wanted to say, I would have followed you. Sorry.', "You waited. Most people in this job don't wait."] },
  BRUNO: { is: 'bold steel', says: ['Full steam and no brakes. I like you. Stay away from my engine.', 'Snow is only water that has not met you yet.'] },
  MARTA: { is: 'heart wary', says: ['You kept one eye on the door. So did I, for years.', 'You loved somebody, and you trusted nobody. That is most of being a mother.'] },
  ODILE: { is: 'sly careful', says: ['You showed them one hand, darling, and they all looked at it.', "I shall not ask how you did it. That is the highest compliment I have."] },
};
const words = { tie: 'the lantern', late: ['No File', 'Subject boarded after the whistle. Nothing is known. The Office finds that suspicious.'] };
module.exports = { tags, cards, cast, words };
