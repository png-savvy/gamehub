'use strict';
// Who the players were: read by story/profile.mjs, which explains the four scales and how all of this is used.
// tags: what every answer says about whoever gives it. They are written in the script itself, right after the answer.
const { nodes } = require('./index');
const tags = Object.fromEntries(Object.values(nodes).filter((n) => n.choice).map((n) => [n.id, n.choice.options.map((o) => o.tag)]));
const cards = {
  'heart bold': ['The One Who Jumps', 'You let go of the flying sleigh first, and looked for the roof second. Somebody always catches you. Buy them a drink.'],
  'heart careful': ['The Lamp Outside the Window', 'You worry about people in small, practical ways. They find out years later, and then they have to sit down.'],
  'heart honest': ['The Warm Truth', 'You say the hard thing and put the kettle on at the same time.'],
  'heart sly': ['The Bottom Drawer', 'You hide things from people because you love them. They will find out. They always find out.'],
  'heart trust': ['The Open Kitchen', 'A stranger in tights got soup from you within ten minutes. This is either wisdom or a very serious problem.'],
  'heart wary': ['The Hand on the Door', 'You love hard, and you check who is on the step first.'],
  'steel bold': ['The Last Biscuit', 'You saw what you wanted, and you took it. It was only afterwards that you asked whose it was.'],
  'steel careful': ['A to C', 'You did the job in front of you, in the right order, until the job was done. Somebody has to. It was you.'],
  'steel honest': ['Black Ink', 'You believe that rules are for everybody, and you would put Santa on the List. You would spell his name right.'],
  'steel sly': ['Mr. Tiny', 'People bring you cannoli, and nobody can remember why they started.'],
  'steel trust': ['The Other End of the Rope', 'Somebody asked you to hold it, and you held it. You did wonder what was on it.'],
  'steel wary': ['Page Forty-One', 'You read the whole contract. You wrote most of it.'],
  'bold honest': ['Nice Hat', 'You walk in with a bell on your head and say exactly what you came to say.'],
  'bold sly': ['The Getaway Driver', 'You have a plan, and the plan has a van in it. It is never a good van.'],
  'bold trust': ['This Way Up', 'You climbed into the crate and let somebody else nail down the lid. Magnificent. Please never do it again.'],
  'bold wary': ['The Bat Behind the Door', 'You swing first, and ask to see some identification.'],
  'careful honest': ['The Clean Page', 'You tell the truth, in order, with dates. Nobody has ever got jam on your paperwork.'],
  'careful sly': ['A Dry Leg', 'You had the evidence down your trousers the whole time, and you walked out as if it were nothing.'],
  'careful trust': ['The Light Left On', 'You wait. You do not make a fuss about it. The door is open, and there is soup.'],
  'careful wary': ['Four Hats', 'You packed for every kind of weather, and then you stayed in.'],
  'honest trust': ['The One Who Asked', 'Everybody else snooped. You just held it up and said, "Is this my dad?"'],
  'honest wary': ['The First Question', 'You want to know who, and when, and why nobody mentioned it before.'],
  'sly trust': ['Lucky Guess', 'You would trust your friends with your life. You would not trust them with the whole story.'],
  'sly wary': ['The Locked Safe', 'Everybody at the table wonders what is in yours. You have moved it twice.'],
};
// Said to the player whose choices come closest to the character's own.
const cast = {
  TINY: { is: 'honest trust bold', says: [['You would have posted yourself, too. | I can tell. You have got a parcel sort of face.', 'warm'], ['You say please to toasters. | I thought it was only me.', 'joy']] },
  FRANK: { is: 'steel honest heart', says: [['You would have taken the call, too. | I am not saying it is a good thing.', 'warm'], ['I would have dinner with you. At home. | I do not say that to people.', 'calm']] },
  HAZEL: { is: 'heart sly', says: [['You keep things from people, for their own good. | So did I, love. Look how that went.', 'sad'], ['You would have said it was vegetables. | It is a good one. I used it for years.', 'sly']] },
  SANTA: { is: 'heart careful', says: [['You mean so well. | Take it from me. Sooner is better.', 'sad'], ['I had you down as Nice. | It was close, mind you.', 'warm']] },
  MO: { is: 'bold wary', says: [['You look first, and then you jump off the roof. | Respect.', 'sly'], ['I trust you about as far as I can throw Tiny. | That is a compliment.', 'warm']] },
  KROLL: { is: 'steel! sly', says: [['You would have read page forty-one. | Call my office.', 'sly'], ['They will say you have no heart. | One simply keeps it in the vault.', 'calm']] },
  DEE: { is: 'careful honest', says: [['You put sixty back. | That is who you are. Never mind the forty.', 'warm'], ['You keep the meter running, and you wait for people. | I notice that.', 'calm']] },
  PELL: { is: 'careful wary', says: [['You saw a reindeer, and you wrote down nothing. | I know that look.', 'sly'], ['You are careful. It is a good way to stay out of trouble. | It is a bad way to stay friends.', 'calm']] },
};
const words = { tie: 'the bell', late: ['The Late Parcel', 'You arrived after everybody had already made their mistakes. Suspiciously clean.'] };
module.exports = { tags, cards, cast, words };
