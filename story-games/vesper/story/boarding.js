'use strict';
// The start: four ways to answer Emil, and what each of them does to the night.
const { ADA, EMIL, PIA, DAHL, JANEK, BRUNO, row, scene, more, is } = require('./say');
const { onward } = require('./route');
const running = { ADA: { x: -0.9, f: -1, pose: 'reach', mood: 'afraid', y: 0.28, z: -0.75 }, EMIL: { x: -2.5, f: 1, pose: 'reach', mood: 'afraid', run: 1 } };
const chase = (s) => (s.f.emil === 'left' ? 'a_toss' : 'a_haul');
const meet = (s) => (s.f.dahl === 'hunt' ? 'a_dahl' : 'a_janek');

module.exports = {
  a_open: {
    time: 1405,
    ...scene('platform', row('ADA:calm:lamp', 'BRUNO:worry'), [
      BRUNO('Last train to the border, Ada. At six in the morning they close it for good.', 'wide worry'),
      ADA('Then we will be there by six. I have never been late.', 'med'),
      BRUNO("The secret police are on the platform. They're looking for a little girl.", 'worry'),
      ADA('She is not on my train. Go and light your fire, Bruno.', 'stern'),
    ], { next: 'a_emil' }),
  },
  a_emil: scene('platform', row('ADA:calm:lamp', 'EMIL:warm', 'PIA:calm'), [
    EMIL('Hello, Ada.', 'wide worry steam'),
    ADA('Emil. My own brother. Six years without one letter, and now you want something.', 'angry'),
    EMIL("This is Pia. She's nine. Her mother is waiting for her on the other side of the border.", 'two:EMIL,PIA warm'),
    PIA('Your coat has nine buttons. One of them is different.', 'calm'),
    ADA('Is this the girl the police are looking for?', 'med shock'),
    EMIL('Yes. If they catch her, she will never see her mother. Hide her on your train. Just for tonight.', 'med sad pose:plead'),
    ADA('And if they catch me?', 'worry'),
    EMIL('Prison. For all three of us.', 'sad'),
  ], {
    choice: {
      ask: 'You are Ada, and it is your train. What do you do with Emil and Pia?',
      options: [
        { t: 'Take them both.', tag: 'heart bold', fx: (s) => (s.f.emil = 'here'), note: 'Two passengers who are not on any list.', after: 'You hid Pia on the train, and took your brother along.', to: 'a_yes' },
        { t: 'Take the girl. Leave your brother behind.', tag: 'steel wary', fx: (s) => ((s.f.emil = 'left'), s.bond.pia--), note: 'Emil nods. He expected it.', after: 'You took Pia, and left your brother on the platform.', to: 'a_left' },
        { t: 'Say no to both of them.', tag: 'steel careful', fx: (s) => (s.f.no = 1), note: 'It is not your problem. Not yet.', after: 'You said no to your brother.', to: 'a_no' },
        { t: 'Call the secret police over.', tag: 'steel! wary', fx: (s) => ((s.f.sold = 1), (s.f.taken = 1), (s.bond.pia -= 1), (s.bond.dahl += 2)), note: 'You raise your lantern and wave.', after: 'You called the police, and they arrested your brother.', to: 'a_call' },
      ],
    },
  }),
  a_yes: more([
    ADA('Compartment Seven. Pull down the blind, and open the door to nobody.', 'med stern'),
    EMIL('You just broke the law, Ada.', 'warm'),
    EMIL('Take Pia first. They must not see us together. I will jump on at the last second.', 'worry'),
  ], { next: 'a_whistle' }),
  a_left: more([
    ADA('I will take her. Not you. The last time you ran, they kept me in a cell for three days.', 'med angry'),
    EMIL("Then listen. She likes her toast in triangles, and she doesn't like the dark.", 'two:EMIL,PIA sad'),
    PIA('Are you coming?', 'afraid'),
    EMIL('Not on this one.', 'sad'),
  ], { next: 'a_whistle' }),
  a_no: more([
    ADA('No. I have a timetable, and I keep it.', 'med stern'),
    EMIL('They will take her tonight, Ada.', 'shock'),
    ADA('Then you should not have brought her here.', 'stern'),
    PIA('Goodbye. I liked your button.', 'sad'),
  ], { next: 'a_no2' }),
  a_no2: scene('platform', row('EMIL:afraid', 'PIA:afraid', 'DAHL:stern', 'JANEK:angry:point'), [
    JANEK('There! That is the girl! Stop them!', 'wide angry whistle'),
    EMIL('Ada! Ada, please!', 'afraid'),
  ], {
    choice: {
      ask: 'The train is starting to move. They have seconds. What do you do?',
      options: [
        { t: 'Hold the door open, and shout for them to run.', tag: 'heart bold', fx: (s) => ((s.f.emil = 'here'), s.heat++, s.bond.pia++), note: 'Pia jumps first. Emil is right behind her.', after: 'You changed your mind, and held the door for them.', to: 'a_haul' },
        { t: 'Look at your watch. Leave on time.', tag: 'steel! careful', fx: () => {}, note: '11:30. Exactly.', after: 'You left on time.', to: 'e_time0' },
      ],
    },
  }),
  a_call: scene('platform', row('EMIL:shock', 'ADA:stern:raise', 'PIA:worry', 'DAHL:shock'), [
    ADA('Officer! The girl you want is over here.', 'wide stern'),
    EMIL('Ada, no. What have you done?', 'shock'),
    PIA('Hello, Papa.', 'sad'),
    ADA('Papa?', 'shock'),
    EMIL("He's not her father! He stole her from her mother!", 'med angry'),
    DAHL('Put him in the baggage car, Corporal. Thank you, conductor. My daughter and I will ride with you.', 'stern'),
  ], { next: 'i_ride' }),

  // ---- the police want to come too
  a_whistle: scene('leaving', { ADA: { x: -1.5, f: 1, pose: 'lamp', mood: 'worry', y: 0.28, z: -0.75 }, DAHL: { x: 0.65, f: -1, pose: 'behind', mood: 'calm' }, JANEK: { x: 1.5, f: -1, pose: 'point', mood: 'angry', z: -0.15 } }, [
    JANEK('Stop that train! By order of the secret police!', 'wide angry whistle'),
    DAHL('Do not shout, Corporal. Good evening, conductor. Would you hold the door for us?', 'warm'),
  ], {
    choice: {
      ask: 'The train is rolling, and two secret policemen want to get on. What do you do?',
      options: [
        { t: 'Hold the door for them.', tag: 'careful sly', fx: (s) => ((s.late += 3), s.bond.dahl++), note: 'He says thank you. He means it.', after: 'You held the door for the secret police.', to: chase },
        { t: 'Go faster. Make them run for it.', tag: 'bold', fx: (s) => s.bond.dahl--, note: 'You wave the green light at Bruno.', after: 'You made the secret police run for the train.', to: 'a_leap' },
        { t: 'Kick the inspector off the step.', tag: 'bold! steel', fx: (s) => (s.bond.dahl -= 2), note: 'He was not expecting that. Neither were you.', after: 'You tried to kick Inspector Dahl off the step.', to: 'a_kick' },
      ],
    },
  }),
  a_leap: scene('leaving', { DAHL: { x: -4.2, f: 1, pose: 'reach', mood: 'stern', run: 1 }, JANEK: { x: -5.2, f: 1, pose: 'reach', mood: 'afraid', run: 1 } }, [], { beat: { play: 'leap', ms: 4600 }, next: chase }),
  a_kick: scene('side', { ADA: { x: -0.75, f: 1, pose: 'reach', mood: 'angry' }, DAHL: { x: 0.35, f: -1, pose: 'reach', mood: 'shock' } }, [DAHL('Conductor, what are you doing?', 'two:ADA,DAHL shock')], {
    action: {
      kind: 'pull', label: 'Kick him off!', play: 'shove', ms: 6500, need: 0.6, tail: 4600,
      stakes: ['He climbs aboard', 'He falls off'],
      okFx: (s) => (s.f.dahl = 'thrown'), failFx: (s) => ((s.heat += 1), (s.f.kicked = 1), s.bond.dahl--),
      okNote: 'Inspector Dahl is lying in the snow. His hat is still aboard.', failNote: 'He is aboard, and he is not smiling any more.',
      after: (s) => (s.f.dahl === 'thrown' ? 'You kicked Inspector Dahl off the train.' : 'Dahl held on, and climbed aboard angry.'),
      ok: chase, fail: chase,
    },
  }),
  a_haul: scene('leaving', running, [EMIL('Ada! Your hand!', 'two:ADA,EMIL afraid whistle')], {
    action: {
      kind: 'pull', label: 'Pull him aboard!', play: 'haul', ms: 6500, need: 0.5, tail: 5600,
      stakes: ['He is left behind', 'He is aboard'],
      okFx: (s) => (s.f.letter = 1), failFx: (s) => (s.f.emil = 'left'),
      okNote: 'Emil lands on his knees, laughing.', failNote: 'The police have Emil. Pia is alone with you now.',
      after: (s) => (s.f.emil === 'here' ? 'You pulled Emil onto the moving train.' : 'You lost hold of Emil, and the police took him.'),
      ok: meet, fail: meet,
    },
  }),
  a_toss: scene('leaving', running, [EMIL("Not me, Ada! Take the case! Her mother's letter is in it!", 'two:ADA,EMIL afraid whistle')], {
    action: {
      kind: 'pull', label: 'Catch the case!', play: 'toss', ms: 6500, need: 0.55, tail: 6400,
      stakes: ['The letter is lost', 'You have the letter'],
      okFx: (s) => (s.f.letter = 1), failFx: () => {},
      okNote: 'You have the letter. The police have Emil.', failNote: 'The letter is lost. The police have Emil.',
      after: (s) => (s.f.letter ? 'You caught the letter, and watched them arrest your brother.' : 'You lost the letter, and watched them arrest your brother.'),
      ok: meet, fail: meet,
    },
  }),

  // ---- the photograph
  a_dahl: scene('corridor', row('ADA:worry', 'DAHL:calm:behind', 'JANEK:calm'), [
    (s) => s.f.kicked
      ? DAHL('Inspector Dahl, secret police. You tried to kick me off your train. I will say it was the wind.', 'wide stern')
      : DAHL('Inspector Dahl, secret police. I am looking for my daughter.', 'wide calm'),
    DAHL('Her name is Pia. Four days ago, a man stole her from her school.', 'detail:photo sad paper'),
    ADA('Your daughter?', 'shock'),
    (s) => s.f.no
      ? DAHL('I saw her jump onto this train. She is here somewhere. Where is she, conductor?', 'worry')
      : DAHL('When she is frightened, she counts things. Stairs. Buttons. Have you seen her, conductor?', 'worry'),
  ], {
    choice: {
      ask: 'Emil never said that her father was a policeman. What do you tell Dahl?',
      options: [
        { t: 'Lie: “No. I have not seen her.”', tag: 'sly', fx: (s) => ((s.f.lied = 1), s.heat++), note: 'He puts the photograph away very slowly.', after: 'You lied to Dahl about his daughter.', to: 'a_lied' },
        { t: 'Help him look, and lead him the wrong way.', tag: 'sly! bold', fx: (s) => ((s.f.led = 1), s.late++), note: 'You start with the coal.', after: 'You helped Dahl search all the wrong places.', to: 'a_led' },
        { t: 'Tell him: “She is in Compartment Seven.”', tag: 'honest trust', fx: (s) => ((s.f.taken = 1), (s.bond.pia -= 1), (s.bond.dahl += 2)), note: 'He closes his eyes for a moment.', after: 'You told Dahl where his daughter was.', to: 'x_taken' },
        { t: 'Push him off the train.', tag: 'bold! steel', fx: (s) => (s.bond.dahl -= 2), note: 'The door is right there.', after: 'You decided to throw a policeman off a moving train.', to: 'p_shove' },
      ],
    },
  }),
  a_lied: more([DAHL('That is a pity. My corporal will start at the back, and look behind every door.', 'sad'), JANEK('Sorry about this, miss.', 'worry')], { next: 'a_room' }),
  a_led: more([ADA('Children love the coal wagon, Inspector. Mind your coat.', 'sly'), DAHL('This will take all night.', 'tired'), ADA('Yes. I am afraid it will.', 'calm')], { next: 'a_room' }),
  a_janek: scene('corridor', row('ADA:worry', 'JANEK:worry'), [
    JANEK("Corporal Janek, secret police. My inspector is, um. He's not on the train any more.", 'wide worry'),
    ADA('How careless of him.', 'sly'),
    JANEK("We're looking for this girl, miss. She's his daughter. Have you seen her?", 'detail:photo worry paper'),
  ], {
    choice: {
      ask: 'Janek is nineteen, and he is all alone. What do you do with him?',
      options: [
        { t: 'Lie: “No. I have not seen her.”', tag: 'sly careful', fx: (s) => s.heat++, note: 'He writes it down. He believes you.', after: 'You lied to Corporal Janek.', to: 'a_room' },
        { t: 'Tell him the truth, and ask for his help.', tag: 'honest trust!', fx: (s) => (s.f.janek = 'ally'), note: 'Nobody has ever asked him for help before.', after: 'You told Janek the truth, and he joined you.', to: 'a_jally' },
        { t: 'Lock him in the washroom.', tag: 'bold sly', fx: (s) => (s.f.janek = 'locked'), note: 'He says sorry through the door.', after: 'You locked Corporal Janek in the washroom.', to: 'a_room' },
      ],
    },
  }),
  a_jally: more([JANEK('A little girl? And they told me she was dangerous.', 'shock'), JANEK("Then I didn't see her, miss. I'm very good at not seeing things.", 'warm')], { next: 'a_room' }),

  // ---- what this is all about
  a_room: scene('room7', (s) => row('PIA:calm', 'ADA:stern', is.emil(s) && 'EMIL:worry'), [
    (s) => is.emil(s)
      ? [
          ADA("She is a policeman's daughter. You stole a policeman's daughter!", 'wide angry door'),
          EMIL('He stole her first. Her real mother is called Marta. She was in prison, for printing a newspaper.', 'med stern'),
          EMIL('The secret police took her baby, and gave it to one of their own men. To Dahl.', 'sad'),
          EMIL('Marta has been looking for her for eight years. Tonight she is waiting at the border.', 'med warm'),
        ]
      : s.f.letter
        ? [
            ADA("There is a letter in Emil's case. It is from your mother.", 'wide worry paper'),
            ADA('They took my baby from me in prison, and gave her to a policeman called Dahl.', 'detail:letter sad'),
            ADA('I will wait for her at the border. Tell her I never let go. Marta.', 'detail:letter sad'),
          ]
        : [
            ADA('What did my brother tell you about your mother?', 'wide worry door'),
            PIA('He said the police took me from her when I was a baby. He said her name is Marta.', 'calm'),
            ADA('And tonight she is waiting at the border.', 'shock'),
          ],
    (s) => (s.f.dahl === 'thrown' ? PIA('Where is Papa?', 'med worry') : PIA('Is Papa on the train?', 'med worry')),
  ], {
    choice: {
      ask: 'Pia is looking straight at you. What do you tell her?',
      options: [
        { t: (s) => (s.f.dahl === 'thrown' ? 'The truth: “I pushed him into the snow.”' : 'The truth: “Yes. He is looking for you.”'), tag: 'honest', fx: (s) => (s.bond.pia += 1), note: 'Pia will remember that you told her.', after: 'You told Pia the truth about her father.', to: 'a_true' },
        { t: 'A lie: “No, he is at home.”', tag: 'sly', fx: (s) => ((s.bond.pia -= 2), (s.f.liedPia = 1)), note: 'You blinked twice. She counted.', after: 'You lied to Pia, and she knew.', to: 'a_lie' },
        { t: '“Do you want him to be?”', tag: 'heart', fx: (s) => (s.bond.pia += 1), note: 'Nobody has asked her that before.', after: 'You asked Pia what she wanted.', to: 'a_want' },
      ],
    },
  }),
  a_true: more([(s) => (s.f.dahl === 'thrown' ? PIA('Was it soft snow?', 'worry') : PIA('When he is worried, he does not sleep. He sits outside my door.', 'sad')), (s) => (s.f.dahl === 'thrown' ? ADA('Very soft.', 'sad') : ADA('Then he will be easy to hear.', 'warm'))], { next: onward }),
  a_lie: more([PIA('You blinked twice. People do that when they lie.', 'calm'), ADA('Pia...', 'sad'), PIA("It's all right. Everybody is lying tonight.", 'sad')], { next: onward }),
  a_want: more([PIA('He cuts my toast in triangles. But he locks the door when I ask about my mother.', 'sad'), ADA('That is not a yes.', 'warm'), PIA("It isn't a no.", 'calm')], { next: onward }),

  // ---- the other night: you called the police yourself
  i_ride: scene('corridor', row('ADA:calm', 'PIA:sad', 'DAHL:warm'), [
    DAHL('The roads are snowed in. We will ride to the border, and take a car home in the morning.', 'wide warm'),
    PIA('I had a button like yours. Look. It is on a string.', 'detail:button calm lullaby'),
    ADA('Where did you get that?', 'shock'),
    PIA("I've always had it. Since I was a baby.", 'calm'),
    ADA('That button came off my coat. Eight years ago. On this train.', 'med shock'),
    DAHL('Come along, Pia. Good night, conductor.', 'stern'),
  ], { do: (s) => (s.f.button = 1), next: 'i_know' }),
  i_know: scene('corridor', { ADA: { x: 0, f: 1, pose: 'rest', mood: 'sad' } }, [
    ADA('Thirty-one babies. The secret police said they were orphans. One of them would not stop crying, so I held her.', 'med sad'),
    ADA('It was her. Emil told me the truth. And I called the police.', 'shock'),
  ], { do: (s) => (s.f.emil = 'cuffed'), next: 'x_ask' }),
};
