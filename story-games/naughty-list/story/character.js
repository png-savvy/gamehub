'use strict';
// Who the players were: read by story/profile.mjs, which explains the four scales and how all of this is used.
// tags: what every answer says about whoever gives it. They are written in the script itself, right after the answer.
const { nodes } = require('./index');
const tags = Object.fromEntries(Object.values(nodes).filter((n) => n.choice).map((n) => [n.id, n.choice.options.map((o) => o.tag)]));
const cards = {
  'heart bold': ['The One Who Jumps', 'When somebody needs you, you go, and you work out how on the way there.'],
  'heart careful': ['The Lamp Outside the Window', 'You look after people quietly. They often don\'t find out until years later.'],
  'heart honest': ['The Warm Truth', 'You tell people the hard thing, and then you make them some soup.'],
  'heart sly': ['The Bottom Drawer', 'You hide things from people because you love them. They always find out in the end.'],
  'heart trust': ['The Open Kitchen', 'A complete stranger can knock on your door and be eating soup ten minutes later.'],
  'heart wary': ['The Hand on the Door', 'You love people very much, but you like to check who they are first.'],
  'steel bold': ['The Last Cookie', 'You saw what you wanted, and you took it. You asked whose it was afterwards.'],
  'steel careful': ['A to Z', 'You did the job in front of you, in the right order, until it was done.'],
  'steel honest': ['Black Ink', 'You think that the rules are for everybody. You would put Santa on the Naughty List if he deserved it.'],
  'steel sly': ['The Man with the Book', 'You know everybody\'s secrets, and you never say how.'],
  'steel trust': ['The Other End of the Rope', 'You said you would hold on, so you held on. People can count on you.'],
  'steel wary': ['Page Forty-One', 'You would have read the whole contract before you signed it.'],
  'bold honest': ['Nice Hat', 'You walk right in, and you say exactly what you came to say.'],
  'bold sly': ['The Getaway Driver', 'You always have a plan. It is usually a bad one, and it usually works.'],
  'bold trust': ['This Way Up', 'You climbed into the box, and let somebody else close the lid.'],
  'bold wary': ['The Baseball Bat', 'You are brave, but you ask questions first.'],
  'careful honest': ['The Clean Page', 'You tell the truth, in order, with the dates.'],
  'careful sly': ['A Stiff Leg', 'You had something to hide the whole time, and you very nearly got away with it.'],
  'careful trust': ['The Light Left On', 'You wait for people. You leave the door open, and you keep the soup warm.'],
  'careful wary': ['Four Hats', 'You packed for every kind of weather, just in case.'],
  'honest trust': ['The One Who Asked', 'Other people would have hidden the page. You held it up and asked, "Is this my dad?"'],
  'honest wary': ['The First Question', 'You want to know who, and when, and why nobody told you before.'],
  'sly trust': ['Half the Story', 'You trust your friends with your life. You just don\'t always tell them the whole story.'],
  'sly wary': ['The Locked Safe', 'You keep your secrets locked up, and everybody wonders what they are.'],
};
// Said to the player whose choices come closest to the character's own.
const cast = {
  TINY: { is: 'honest trust bold', says: [['You\'d have climbed into that box, too, wouldn\'t you? I think we\'d be good friends.', 'warm'], ['You always tell people the truth, even when you\'re scared. I do that, too!', 'joy']] },
  FRANK: { is: 'steel honest heart', says: [['You remind me of me. That\'s a compliment. Just go home on time, okay?', 'warm'], ['You say what you mean, and you get things done. I\'d hire you tomorrow.', 'calm']] },
  HAZEL: { is: 'heart sly', says: [['You keep secrets from people because you love them. So did I. Tell them, love, before they open the drawer.', 'sad'], ['You\'d have told him he was a tall elf, too, wouldn\'t you? I thought so.', 'sly']] },
  SANTA: { is: 'heart careful', says: [['You worry about everybody, and you wait too long to say so. I\'m just the same. Don\'t wait.', 'sad'], ['I have you down as Nice. It was close, mind you, but you got there.', 'warm']] },
  MO: { is: 'bold wary', says: [['You check for danger, and then you jump off the roof anyway. I like you.', 'sly'], ['You don\'t trust people right away. Me neither. That\'s why I keep a bat by the door.', 'warm']] },
  KROLL: { is: 'steel! sly', says: [['You know exactly what you want, and you never say why. You should come and work for me.', 'sly'], ['People will say that you have no heart. You do. You simply don\'t show it to them.', 'calm']] },
  DEE: { is: 'careful honest', says: [['You\'d have put that money back, too, honey. That\'s who you are.', 'warm'], ['You take your time, and you tell people the truth. I\'d drive you anywhere.', 'calm']] },
  PELL: { is: 'careful wary', says: [['You see everything, and you say very little. You\'d make a good cop.', 'sly'], ['You\'re very careful with people. It keeps you out of trouble. Just don\'t let it keep you lonely.', 'calm']] },
};
const words = { tie: 'the bell', late: ['The Late Parcel', 'You came in after the others had made all the mistakes. Lucky you.'] };
module.exports = { tags, cards, cast, words };
