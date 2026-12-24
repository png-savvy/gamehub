'use strict';
// Who the players were: read by story/profile.mjs, which explains the four scales and how all of this is used.
// tags: one entry per answer, in the order the answers are written. '' says nothing about anybody.
const grab = ['trust', 'bold', 'careful', 'heart', 'wary steel'];
const tags = {
  c1_open: ['careful wary', 'trust'],
  c1_letter: ['honest', 'sly'],
  c1_sam: ['heart', 'steel'],
  c1_grant: ['trust bold', 'careful', 'wary honest'],
  c1_storm: ['bold', 'careful'],
  c1_takeoff: ['bold', 'careful'],
  c2_wake: ['steel', 'heart', 'trust bold'],
  c2_search: grab,
  c2_search_2: grab,
  c2_fall: ['heart', 'careful', 'steel!'],
  c3_open: ['bold', 'careful', 'steel'],
  c3_camp: ['steel', 'honest', 'heart'],
  c3_ridge: ['wary', 'bold', 'careful'],
  c3_sam_back: ['heart! bold', 'steel!'],
  c3_water: ['heart', 'heart', 'trust', 'steel careful'],
  c3_confess: ['trust heart', 'wary', 'steel wary'],
  c4_open: ['heart bold', 'careful'],
  c4_talk: ['careful', 'heart', 'trust'],
  c4_vargas: ['steel!', 'sly!', 'bold heart', 'bold! wary'],
  c5_landing: ['steel sly', 'heart! bold', 'heart', 'trust'],
  c5_overboard: ['bold!', 'careful'],
  c5_chase: ['heart', 'bold!', 'careful sly', 'steel'],
  c6_choice: ['trust', 'honest bold', 'careful wary', 'sly! steel', 'honest', 'honest!', 'sly'],
};
const cards = {
  'heart bold': ['The One Who Goes Back', 'You run toward the trouble and work out the plan on the way. Somebody always owes you their life, and you always forget who.'],
  'heart careful': ['The Steady Shoulder', 'You carry people slowly and put them down gently. It costs hours. You never mention the hours.'],
  'heart honest': ['The Clean Wound', 'You tell people where it hurts, and then you hold the lamp while they look.'],
  'heart sly': ['The Kind Liar', 'You lie the way other people hand out blankets. Nobody ever finds out how cold it was.'],
  'heart trust': ['The Open Hand', 'Strangers get a seat, a drink and the benefit of the doubt. The jungle has eaten people for less.'],
  'heart wary': ['The Night Watch', 'You love about four people, and you have counted the exits for all of them.'],
  'steel bold': ['The Straight Line', 'The box, the river, the village. Anything standing in between was only weather.'],
  'steel careful': ['The Cold Box', 'You keep what matters at four degrees. Some of it is vaccine.'],
  'steel honest': ['The Hard Answer', 'You would leave somebody behind, and you would tell them so to their face.'],
  'steel sly': ['The Quiet Deal', 'You would sell the river twice and keep both receipts. The terrible part is how often it works.'],
  'steel trust': ['The Good Soldier', 'You give people a job and never look over your shoulder. They had better do it.'],
  'steel wary': ['The Locked Case', 'Nobody gets a second chance to cheat you. Hardly anybody gets a first.'],
  'bold honest': ['The Loud One', 'You talk to jaguars, captains and rich men in the same voice. It is not a quiet voice.'],
  'bold sly': ['The Smuggler', 'Low over the trees, lights off, smiling. You have a story ready for whoever is waiting on the ground.'],
  'bold trust': ['The Leap', 'You jump first, and trust somebody to have brought a rope. So far, somebody has.'],
  'bold wary': ['The Short Fuse', 'You do not believe a word of it, and you would sooner hit it than wait and see.'],
  'careful honest': ['The Logbook', 'You check it, you write it down, and you do not round up.'],
  'careful sly': ['The Flooded Tree', 'You let trouble go past with its engine running, and you do not breathe until it is round the bend.'],
  'careful trust': ['The Second Pair of Hands', 'You take your time, and you take people at their word. The jungle does not see that very often.'],
  'careful wary': ['The One Who Checks the Straps', 'Somebody else had already checked. You checked anyway, and you will again.'],
  'honest trust': ['The Glass Pocket', 'You say everything and you believe everything. By rights it should have got you killed by lunch.'],
  'honest wary': ['The Awkward Question', 'What is in the case? Who is paying you? You ask it in front of everybody, and then you wait.'],
  'sly trust': ['The Card Player', 'Your friends get to see your hand. Nobody else gets to see so much as your face.'],
  'sly wary': ['Two Names', 'You told nobody the whole truth, and you assumed they were returning the favour.'],
};
// Said to the player whose choices come closest to the character's own. A line is written like any other in the story: | is a breath.
const cast = {
  ROSA: { is: 'bold heart', says: [['You fly like me. Straight at it, | and sorry afterwards.', 'warm'], ['I would give you the left seat. | I would not sleep while you had it.', 'sly']] },
  TEO: { is: 'trust bold honest', says: [['You would have trusted my straps. I can tell.', 'warm'], ['My mother would like you. | She worries about people like you.', 'warm']] },
  SAM: { is: 'heart honest', says: [['You say the hard thing, and then you stay to help. | That is most of medicine.', 'warm'], ['If I am ever on the ground again, | I hope it is you on the other end of the stretcher.', 'calm']] },
  GRANT: { is: 'sly bold', says: [['We would get along, you and I. | I would count my money afterwards.', 'sly'], ['You have an honest face. So did I. | It paid very well.', 'sly']] },
  LUZ: { is: 'careful heart', says: [['You checked twice. | The sky is full of people who checked once.', 'calm'], ['Careful pilots are very dull on the radio. | I have never had to look for one.', 'warm']] },
  BRITO: { is: 'steel wary', says: [['Señor Vargas is always hiring people like you.', 'sly'], ['You look at people the way I do. | Like a list.', 'stern']] },
  VARGAS: { is: 'steel! sly', says: [['Everything has a price, and you did not even blink. | Come and see me.', 'sly'], ['They will call you cold. | They will also call you first.', 'calm']] },
  ANA: { is: 'trust heart', says: [['You open the door before you know who is knocking. | My son gets that from me.', 'warm'], ['People like you get robbed. | And then they get helped. I have seen both.', 'calm']] },
  RUIZ: { is: 'sly careful', says: [['You kept very quiet about that. Good. | Quiet people get promoted.', 'sly'], ['I would never write down what you did. | I would only remember it.', 'stern']] },
};
const words = { tie: 'the compass', late: ['The Stowaway', 'You turned up so late that nobody can say what kind of person you are. That may be the idea.'] };
module.exports = { tags, cards, cast, words };
