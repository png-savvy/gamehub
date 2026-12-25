'use strict';
// The quiet scenes between the plans. One after each, never the same twice, and only with people who are really there.
const { ADA, EMIL, PIA, DAHL, JANEK, BRUNO, MARTA, ODILE, row, scene, more, is } = require('./say');
const { onward } = require('./route');

module.exports = {
  // Emil, and the six years without a letter
  q_emil: scene('corridor', row('EMIL:tired', 'ADA:stern'), [
    EMIL('She is asleep. She counted the lamps until she ran out of numbers.', 'wide tired'),
    ADA('Six years, Emil. Not one letter.', 'stern'),
    EMIL('Marta and I printed that newspaper together. The police came, and I got out of the window. She did not.', 'sad'),
    EMIL('I could not write that down in a letter.', 'sad'),
  ], {
    choice: {
      ask: 'Emil ran away, and Marta went to prison for it. What do you say to him?',
      options: [
        { t: '“You came back. That is what counts.”', tag: 'heart trust', fx: (s) => ((s.f.forgave = 1), s.bond.pia++), note: 'He looks out of the window for quite a long time.', after: 'You forgave your brother.', to: 'q_emil1' },
        { t: '“You left her there. And you left me.”', tag: 'honest steel', fx: (s) => (s.f.blamed = 1), note: 'He does not make a joke. That is new.', after: 'You told Emil exactly what you thought of him.', to: 'q_emil2' },
      ],
    },
  }),
  q_emil1: more([EMIL('I practised what I would say to you. It was much longer.', 'warm'), ADA('Save it. We have a whole night.', 'warm')], { next: onward }),
  q_emil2: more([EMIL('Yes. That is why I went into that school, and got her out.', 'sad'), ADA('It is a start.', 'stern')], { next: onward }),

  // What is she like?
  q_pia: scene('night7', row('PIA:calm', 'ADA:tired'), [
    PIA('Ada? What is my mother like?', 'wide calm'),
    ADA('I have never met her.', 'tired'),
    PIA('But what do you think?', 'worry'),
  ], {
    choice: {
      ask: 'Pia wants to know what her mother is like, and you have no idea. What do you say?',
      options: [
        { t: '“Stubborn. She has waited for eight years.”', tag: 'honest', fx: (s) => (s.bond.pia += 1), note: 'Pia thinks about it. She seems pleased.', after: 'You told Pia that her mother was stubborn.', to: 'q_pia1' },
        { t: '“She has a big house, and a white horse.”', tag: 'sly heart', fx: (s) => (s.bond.pia -= 1), note: 'She asks for the name of the horse.', after: 'You invented a white horse for Pia’s mother.', to: 'q_pia2' },
        { t: '“What do you want her to be like?”', tag: 'heart trust', fx: (s) => (s.bond.pia += 1), note: 'She has clearly been thinking about it.', after: 'You asked Pia what kind of mother she wanted.', to: 'q_pia3' },
      ],
    },
  }),
  q_pia1: more([PIA('I am stubborn too. Papa says it is a fault.', 'warm'), ADA('It is not a fault tonight.', 'warm')], { next: onward }),
  q_pia2: more([PIA('What is the horse called?', 'calm'), ADA('It is called... Horse.', 'worry'), PIA('You are making this up.', 'sad')], { next: onward }),
  q_pia3: more([PIA('Loud. Our house is very quiet.', 'calm'), PIA('And I want her to ask me things.', 'sad'), ADA('What kind of things?', 'warm'), PIA('Like that.', 'warm')], { next: onward }),

  // Dahl, when he thinks that nobody is listening
  q_dahl: scene('corridor', row('DAHL:tired', 'JANEK:worry'), [
    JANEK("You should sit down, sir. You haven't slept for four days.", 'wide worry'),
    DAHL('She has a cough in the winter. Did he bring her scarf, that man? Did he even think of a scarf?', 'worry'),
    JANEK("What happens to her, sir? If the other office finds her first?", 'worry'),
    DAHL('Then she goes into a home, and I will never see her again. So we will find her first.', 'afraid'),
  ], { next: onward }),
  q_dahl2: scene('dining', row('DAHL:sad', 'ADA:calm'), [
    DAHL('You cut the bread like this. Two cuts, and you have four triangles. She will not eat squares.', 'wide sad'),
    ADA('You should tell that to her mother.', 'warm'),
    DAHL('I have written it down. There are nine pages.', 'sad paper'),
  ], {
    choice: {
      ask: 'Dahl holds out nine pages about how to look after Pia. What do you do?',
      options: [
        { t: 'Take them. “I will give them to Marta.”', tag: 'heart careful', fx: (s) => (s.f.pages = 1), note: 'Page four is only about hats.', after: 'You promised to give Marta his nine pages about Pia.', to: 'q_dahl3' },
        { t: '“Give them to her yourself.”', tag: 'honest bold', fx: (s) => (s.bond.dahl += 1), note: 'He folds them up again, very slowly.', after: 'You told Dahl to face Pia’s mother himself.', to: 'q_dahl4' },
      ],
    },
  }),
  q_dahl3: more([DAHL('Page six is important. It is about thunder.', 'worry')], { next: onward }),
  q_dahl4: more([DAHL('I have arrested generals, conductor. I am afraid of that woman.', 'afraid')], { next: onward }),

  // Odile's cards: what she says about them is true, and it helps
  q_odile: scene('dining', row('ODILE:sly', 'ADA:tired'), [
    ODILE('Sit down, darling. You look terrible. Pick a card.', 'wide sly'),
    ADA('I do not believe in cards.', 'tired'),
    ODILE('They do not mind.', 'warm'),
  ], {
    choice: {
      ask: 'Madame Odile puts three cards on the table, face down. Which one do you turn over?',
      options: [
        { t: 'The card on the left.', tag: 'careful', fx: (s) => (s.f.river = 1), note: 'It is THE RIVER.', after: 'You turned over THE RIVER.', to: 'q_river' },
        { t: 'The card in the middle.', tag: 'bold', fx: (s) => (s.f.fool = 1), note: 'It is THE FOOL.', after: 'You turned over THE FOOL.', to: 'q_fool' },
        { t: 'The card on the right.', tag: 'wary', fx: (s) => (s.f.hare = 1), note: 'It is THE HARE.', after: 'You turned over THE HARE.', to: 'q_hare' },
      ],
    },
  }),
  q_river: more([ODILE('White ice will carry you, darling. Black ice will not. Remember that.', 'stern'), ADA('Why would I walk on ice?', 'worry')], { next: onward }),
  q_fool: more([ODILE('When they stare at you, think about something sad. A dead cat. It works every time.', 'sly'), ADA('Why would they stare at me?', 'worry')], { next: onward }),
  q_hare: more([ODILE('If you must run, take off your coat first. A coat is a handle.', 'stern'), ADA('Why would I run?', 'worry')], { next: onward }),

  // The corporal, and a bowl of soup
  q_janek: scene('corridor', row('JANEK:tired', 'ADA:worry'), [
    JANEK("Sorry, miss. Is there any soup left? I'm not allowed to ask.", 'wide tired'),
    ADA('Has your inspector not fed you?', 'worry'),
    JANEK("He gave me his sandwich. He said he wasn't hungry. He's not a bad man, miss. He's just frightened.", 'sad'),
  ], {
    choice: {
      ask: 'Corporal Janek is hungry, and he is guarding the corridor. What do you do?',
      options: [
        { t: 'Bring him a very big bowl of soup.', tag: 'heart', fx: (s) => (s.heat = Math.max(0, s.heat - 1)), note: 'He eats it standing up, with his eyes closed.', after: 'You brought soup to the corporal who was hunting you.', to: 'q_janek1' },
        { t: '“No soup for policemen.”', tag: 'steel', fx: (s) => s.heat++, note: 'He says sorry.', after: 'You refused to feed the corporal.', to: 'q_janek2' },
      ],
    },
  }),
  q_janek1: more([JANEK("I'm supposed to look in number seven next. But I could look in number eight. By mistake.", 'warm')], { next: onward }),
  q_janek2: more([JANEK("That's fair. I'd better go and look in number seven, then.", 'sad')], { next: onward }),

  // Bruno's reason
  q_bruno: scene('cab', row('BRUNO:sad', 'ADA:tired'), [
    BRUNO('My wife lives in Halm. Did you know that?', 'wide sad'),
    ADA('You never told me.', 'shock'),
    BRUNO('They moved the border one night, and she was on the other side of it. I stop two hundred metres from her kitchen, every single night.', 'sad'),
    BRUNO('When she sees the train, she turns the lamp on and off. Twice.', 'warm'),
  ], {
    choice: {
      ask: 'After tonight, the train will never come here again. What do you tell Bruno?',
      options: [
        { t: '“Then do not turn back. Go home.”', tag: 'heart bold', fx: (s) => (s.f.wife = 1), note: 'He puts more coal on the fire, and says nothing. A lot more coal.', after: 'You told Bruno to go home to his wife.', to: 'q_bruno1' },
        { t: '“I need you to bring the train back.”', tag: 'steel honest', fx: () => {}, note: 'He nods. He has always brought it back.', after: 'You asked Bruno to bring the train back.', to: 'q_bruno2' },
      ],
    },
  }),
  q_bruno1: more([BRUNO('Eleven years. I will need a clean shirt.', 'warm')], { next: onward }),
  q_bruno2: more([BRUNO('Somebody has to. That is what I always tell her.', 'sad')], { next: onward }),

  // The other side
  q_marta: scene('bridge', row('MARTA:worry'), [
    MARTA('Three more hours. I have waited for eight years. I can wait three more hours.', 'wide worry'),
    MARTA('She will be taller than I think. I must not cry straight away. I will frighten her.', 'sad'),
    MARTA('Hello, Pia. I am... No. Hello, Pia. My name is Marta.', 'warm'),
  ], { next: onward }),
};
