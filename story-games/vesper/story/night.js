'use strict';
// "What now?" Four times a night the players pick a plan, in any order, and each plan is a scene of its own that can go very wrong.
const { ADA, EMIL, PIA, DAHL, JANEK, BRUNO, ODILE, row, scene, more, is } = require('./say');
const { onward, NIGHT } = require('./route');

// ---------- the plans ----------
// [id, words, when it can be done, tag, note, after, first node]
const PLANS = [
  ['jump', 'Jump off the train with Pia, and walk.', (s) => s.n > 0, 'bold! wary', 'The snow is deep. That is the good news.', 'You jumped off the train with Pia.', 'j_jump'],
  ['cards', 'Play cards with Inspector Dahl. The winner keeps Pia.', is.hunt, 'bold sly', 'He has never said no to a game of cards.', 'You challenged Dahl to a card game for Pia.', 'c_open'],
  ['show', 'Ask the old magician to make somebody disappear.', () => true, 'sly trust', 'Madame Odile has been waiting eleven years for this.', 'You asked Madame Odile for one last show.', 'm_open'],
  ['cut', 'Unhook the back of the train, with the police in it.', (s) => is.hunt(s) || is.law(s), 'bold steel', 'It is one iron pin. How hard can it be?', 'You tried to unhook the back half of the train.', 'u_open'],
  ['roof', 'Climb onto the roof, and hide at the front of the train.', (s) => is.hunt(s) || is.law(s), 'bold! careful', 'It is minus nineteen up there.', 'You took Pia over the roof of a moving train.', 'r_open'],
  ['list', 'Fetch the hidden list of the 31 stolen babies.', (s) => s.f.button, 'honest bold', 'It has been behind that board for eight years.', 'You went back for the list of names.', 'l_open'],
  ['engine', 'Take over the engine.', (s) => !s.f.bruno, 'bold steel', 'You know which end is the front. That is a start.', 'You went to take over the engine.', 'b_open'],
  ['van', 'Search the baggage car for something useful.', () => true, 'careful wary', 'There is a box in there that nobody signed for.', 'You searched the baggage car.', 'v_open'],
  ['crowd', 'Tell all the passengers who the police are hunting.', () => true, 'honest trust', 'Forty people put down their spoons.', 'You told the whole train the truth.', 'p_open'],
  ['corporal', 'Get the young corporal on your side.', is.law, 'trust heart', 'He has been standing in the corridor for two hours.', 'You had a talk with Corporal Janek.', 'n_open'],
  ['shove', 'Throw Inspector Dahl off the train.', is.hunt, 'bold! steel', 'You open the outside door, and call his name.', 'You decided to throw a policeman off a moving train.', 'p_shove'],
  ['papa', 'Let Pia talk to her father.', is.hunt, 'heart honest', 'She combs her hair first.', 'You let Pia go and talk to Inspector Dahl.', 'h_open'],
  ['sleep', 'Do nothing. Get some sleep.', (s) => s.n > 0, 'careful trust', 'It has been a long day.', 'You went to sleep.', 'e_sleep0'],
];
// Up to five of them at a time: what has not been offered yet comes first, so the list changes every time.
const offer = (s) => {
  const open = PLANS.filter(([id, , can]) => !s.used[id] && can(s)).map((p) => p[0]);
  const sleep = open.includes('sleep') && s.n === 3;
  const list = open.filter((id) => id !== 'sleep');
  const turn = (s.shift || 0) % Math.max(1, list.length);
  const pick = [...list.slice(turn), ...list.slice(0, turn)];
  if (pick.includes('list')) pick.splice(pick.indexOf('list'), 1), pick.unshift('list');
  return new Set([...pick.slice(0, sleep ? 4 : 5), ...(sleep ? ['sleep'] : [])]);
};
const options = PLANS.map(([id, t, , tag, note, after, to]) => ({
  t, tag, note, after, to,
  if: (s) => offer(s).has(id),
  fx: (s) => ((s.used[id] = 1), (s.last = id), s.n++, (s.time = NIGHT[Math.min(4, s.n)] - 30)),
}));

// What they say about the last thing they did.
const about = {
  cards: (s) => PIA(is.pal(s) ? 'Papa keeps his promises. That is the worst thing about him.' : 'Is Papa really asleep?', 'wide calm'),
  show: () => PIA('I still do not know how she did it. I counted everything.', 'wide warm'),
  cut: () => PIA('The train is shorter now.', 'wide calm'),
  roof: () => PIA('Can we go on the roof again?', 'wide warm'),
  list: (s) => PIA(s.f.list ? 'Thirty-one names. I am number fourteen.' : 'He tore up all the names. That was mean.', 'wide calm'),
  engine: () => PIA('Bruno let me pull the whistle.', 'wide warm'),
  van: (s) => (s.f.dyna ? PIA('What does dynamite do?', 'wide calm') : PIA('I hope that barn was empty.', 'wide worry')),
  crowd: () => PIA('A lady gave me an egg. A man gave me a hat. I like the passengers.', 'wide warm'),
  corporal: (s) => PIA({ locked: 'The corporal is saying sorry to the door.', drunk: 'The corporal is singing. He only knows one song.' }[s.f.janek] || 'The corporal said sorry to me four times.', 'wide calm'),
  shove: () => PIA('The snow is very deep here. I think Papa is all right.', 'wide worry'),
  papa: () => PIA('He cried. I have never seen him cry.', 'wide sad'),
};
const hub = {
  ...scene('room7', (s) => row('PIA:calm', 'ADA:worry', is.emil(s) && 'EMIL:calm'), [
    (s) => (s.last ? about[s.last]?.(s) : s.n ? PIA('There are forty-one doors on this train. I counted them.', 'wide calm') : ADA('Five hours to the border. We cannot sit in here and hope.', 'wide worry door')),
    (s) => {
      if (s.n === 0) return is.emil(s) ? EMIL('I have some ideas. You will hate all of them.', 'sly') : PIA('Do you have a plan?', 'calm');
      if (is.hunt(s)) return [0, ADA('Inspector Dahl is still looking for you. We have to do something.', 'worry'), ADA('Dahl has searched half of the train. We are in the other half.', 'worry'), ADA('One hour to the border, and your father is still on this train.', 'afraid')][s.n];
      if (is.pal(s)) return [0, ADA('Your father is on our side. The soldiers at the border are not.', 'worry'), ADA('Now there is only the border. Only.', 'tired'), ADA('One hour to the border. Even your father cannot give orders there.', 'worry')][s.n];
      if (is.law(s)) return [0, ADA('Inspector Dahl is gone. But the corporal still has a gun.', 'worry'), ADA('The corporal is still walking up and down out there.', 'worry'), ADA('One hour to the border. And we still have one policeman.', 'worry')][s.n];
      return [0, ADA('Nobody is hunting us now. But there are soldiers on the bridge.', 'worry'), ADA('It is very quiet. I do not like it.', 'worry'), ADA('One hour to the border. Nobody is behind us. Everybody is in front of us.', 'worry')][s.n];
    },
    (s) => s.n === 3 && is.emil(s) && EMIL('One more good idea, Ada. Or one very bad one.', 'sly'),
  ]),
  do: (s) => ((s.time = NIGHT[s.n]), (s.shift = s.n * 3 + (is.emil(s) ? 0 : 2) + (s.f.led ? 5 : 0) + (s.f.letter ? 0 : 3) + (s.f.janek === 'law' ? 0 : 1) + s.late)),
  choice: { ask: (s) => ['What is the plan?', 'What do you try next?', 'The night is half over. What now?', 'One last plan before the border. What is it?'][s.n], options },
};

module.exports = {
  hub,
  // ---------- the roof ----------
  r_open: scene('roof', (s) => row('PIA:warm', 'ADA:afraid', is.emil(s) && 'EMIL:afraid'), [
    PIA('I can see the whole world from here!', 'wide warm'),
    ADA('Hold on to my coat, and do not let go!', 'afraid'),
    (s) => (is.emil(s) ? EMIL('Ada! Tunnel! There is a tunnel!', 'shock whistle') : PIA('Ada, what is that big black hole?', 'worry whistle')),
  ], {
    choice: {
      ask: 'The train is going into a tunnel, and you are standing on the roof. What do you do?',
      options: [
        { t: 'Lie down flat, on top of Pia.', tag: 'heart careful', fx: () => {}, note: 'There is just enough room. Probably.', after: 'You lay down flat on the roof.', to: 'r_duck' },
        { t: 'Jump to the engine before the tunnel comes.', tag: 'bold!', fx: () => {}, note: 'It is only two metres. It is also moving.', after: 'You jumped for the engine.', to: 'r_vault' },
        { t: 'Stand up straight. It looks high enough.', tag: 'bold steel', fx: () => {}, note: 'It does not look high enough.', after: 'You stood up straight, facing a tunnel.', to: 'e_tunnel0' },
      ],
    },
  }),
  r_duck: {
    lines: [],
    action: {
      kind: 'still', label: 'Stay flat!', play: 'duck', ms: 7500, need: 0.55, tail: 5200,
      stakes: ['Somebody slips off', 'You are safe'],
      okFx: (s) => ((s.f.bruno = 1), (s.heat = 0)), failFx: () => {},
      okNote: 'The tunnel took your cap, and nothing else.', failNote: 'The wind got under you.',
      after: (s) => (s.f.bruno ? 'You lay flat through the tunnel, and reached the engine.' : 'You lifted your head in the tunnel, and lost your grip.'),
      ok: 'r_cab', fail: (s) => (is.emil(s) ? 'r_slip' : 'r_lost'),
    },
  },
  r_vault: {
    lines: [],
    action: {
      kind: 'pull', label: 'Run and jump!', play: 'vault', ms: 6000, need: 0.6, tail: 4600,
      stakes: ['You fall short', 'You make it'],
      okFx: (s) => ((s.f.bruno = 1), (s.heat = 0)), failFx: () => {},
      okNote: 'You land in the coal. It is the best coal you have ever felt.', failNote: 'You are short by the length of a shoe.',
      after: (s) => (s.f.bruno ? 'You jumped from the roof to the engine.' : 'You jumped, and did not quite make it.'),
      ok: 'r_cab', fail: (s) => (is.emil(s) ? 'r_slip' : 'r_lost'),
    },
  },
  r_cab: scene('cab', row('PIA:warm', 'ADA:tired', 'BRUNO:shock'), [
    BRUNO('Ada? Why are you coming in through the roof?', 'wide shock'),
    ADA('This is Pia. She is not on my train.', 'tired'),
    BRUNO('Then she can not-be here, next to the fire. Nobody ever looks in the engine.', 'warm'),
    PIA('Can I pull the whistle?', 'warm'),
  ], { next: onward }),
  r_slip: scene('roof', row('PIA:afraid', 'ADA:afraid', 'EMIL:afraid:reach'), [
    EMIL('Ada! I am slipping! Ada!', 'wide afraid'),
    PIA('Ada, I cannot hold on!', 'afraid'),
  ], {
    choice: {
      ask: 'Emil and Pia are both sliding off the roof. You have one free hand. Who do you hold?',
      options: [
        { t: 'Hold Pia.', tag: 'heart steel', fx: (s) => ((s.f.emil = 'fell'), s.bond.pia++, (s.f.bruno = 1), (s.heat = 0)), note: 'Emil sees you choose. He nods, and lets go.', after: 'You held on to Pia, and Emil fell from the roof.', to: 'r_fell' },
        { t: 'Hold Emil. Pia can drop to the balcony.', tag: 'heart trust', fx: (s) => (is.hunt(s) ? ((s.f.taken = 1), s.bond.pia--) : (s.f.janek = 'ally')), note: (s) => (is.hunt(s) ? 'Pia lands safely. Dahl is standing right there.' : 'Pia lands safely, on top of a policeman.'), after: (s) => (is.hunt(s) ? 'You held on to Emil, and Pia fell into her father’s arms.' : 'You held on to Emil, and Pia fell on Corporal Janek.'), to: (s) => (is.hunt(s) ? 'r_caught' : 'r_squash') },
      ],
    },
  }),
  r_fell: scene('cab', row('PIA:sad', 'ADA:shock', 'BRUNO:worry'), [
    PIA('He landed in the snow. I saw him stand up. He waved.', 'wide sad'),
    ADA('Of course he waved. Idiot.', 'sad'),
    BRUNO('Stay here by the fire, both of you. Nobody looks in the engine.', 'warm'),
  ], { next: onward }),
  r_caught: scene('corridor', row('PIA:sad', 'DAHL:shock'), [
    DAHL('Pia? You fell from the sky.', 'wide shock thud'),
    PIA('Hello, Papa. I was on the roof.', 'sad'),
    DAHL('You are never going out again.', 'stern'),
  ], { next: onward }),
  r_squash: scene('corridor', row('PIA:calm', 'JANEK:shock'), [
    PIA('Sorry. Are you broken?', 'wide calm thud'),
    JANEK("You're the girl. You're really small. They said you were dangerous.", 'shock'),
    PIA('I fell on you.', 'calm'),
    JANEK("I won't tell anybody, miss. I'd have to say how you caught me.", 'warm'),
  ], { next: onward }),
  r_lost: scene('corridor', row('ADA:afraid', 'PIA:tired'), [
    ADA('Are you hurt? Show me your hands.', 'wide afraid thud'),
    PIA('We fell between the carriages. I lost a mitten.', 'tired'),
    ADA('Half the train heard us. We cannot stay here.', 'worry'),
  ], { do: (s) => ((s.heat += 2), (s.late += 2)), next: onward }),

  // ---------- cards with the inspector ----------
  c_open: scene('dining', row('ADA:stern', 'DAHL:calm'), [
    ADA('One game, Inspector. If I win, you stop looking for Pia. If you win, I tell you where she is.', 'wide stern'),
    DAHL('So you do know where she is.', 'calm'),
    ADA('Do you want to play, or not?', 'sly'),
    DAHL('I have not lost a card game since the war. Please, sit down.', 'warm'),
  ], {
    choice: {
      ask: 'Dahl is dealing the cards. How do you play?',
      options: [
        { t: 'Cheat.', tag: 'sly!', fx: () => {}, note: 'There is an ace in your sleeve. There always is.', after: 'You cheated at cards against the secret police.', to: 'c_cheat' },
        { t: 'Put sleeping powder in his soup.', tag: 'sly steel', fx: () => {}, note: 'Madame Odile never travels without it.', after: 'You put sleeping powder in the soup.', to: 'c_soup' },
        { t: 'Play fair, and tell him why you are doing this.', tag: 'honest! trust', fx: (s) => (s.bond.dahl += 2), note: 'He puts his cards down, and listens.', after: 'You played fair, and told Dahl about Pia’s mother.', to: 'c_fair' },
      ],
    },
  }),
  c_cheat: {
    lines: [],
    action: {
      kind: 'still', label: 'Do not blink!', play: 'cards', ms: 7500, need: 0.6, tail: 4800,
      stakes: ['He sees the ace', 'You win Pia'],
      okFx: (s) => ((s.f.dahl = 'friend'), (s.heat = 0)), failFx: (s) => ((s.f.taken = 1), (s.bond.dahl -= 2)),
      okNote: 'Four aces. Inspector Dahl counts them twice.', failNote: 'Five aces. That is one too many.',
      after: (s) => (s.f.taken ? 'Dahl caught you cheating, and won Pia.' : 'You won Pia at cards, with an ace from your sleeve.'),
      ok: 'c_won', fail: 'c_lost',
    },
  },
  c_won: more([DAHL('I have lost. I gave you my word, so I will stop looking.', 'sad'), ADA('Just like that?', 'shock'), DAHL('An honest man has very little else, conductor. I will be in the dining car, if she asks for me.', 'tired')], { next: onward }),
  c_lost: more([DAHL('There are four aces in a pack of cards, conductor. You have the fifth.', 'stern'), ADA('Bad luck.', 'worry'), DAHL('Yes. Compartment Seven, I think? You looked at the door twice.', 'calm')], { next: onward }),
  c_soup: {
    lines: [],
    action: {
      kind: 'still', label: 'Swap the bowls!', play: 'soup', ms: 6500, need: 0.5, tail: 5000,
      stakes: ['You mix them up', 'He eats it'],
      okFx: (s) => ((s.f.dahl = 'asleep'), (s.heat = 0)), failFx: () => {},
      okNote: 'Inspector Dahl is asleep in his soup.', failNote: 'Was it the left bowl? Or the right bowl?',
      after: (s) => (s.f.dahl === 'asleep' ? 'Dahl ate the soup, and fell asleep until noon.' : 'You mixed up the bowls, and ate it yourself.'),
      ok: 'c_asleep', fail: 'e_soup0',
    },
  },
  c_asleep: scene('dining', row('ADA:sly', 'ODILE:warm'), [ODILE('How much of my powder did you give him, darling?', 'wide warm'), ADA('All of it.', 'sly'), ODILE('Then he will wake up on Tuesday.', 'sly')], { next: onward }),
  c_fair: more([
    ADA('Her mother was in prison, for printing a newspaper. Your office took the baby out of her arms.', 'stern'),
    DAHL('They told me she was an orphan. They told all of us that.', 'shock'),
    ADA('Her mother is alive. She is waiting on the other side of the border.', 'sad'),
  ], { next: (s) => (s.bond.dahl >= 2 ? 'c_folds' : 'c_no') }),
  c_folds: more([DAHL('I fold.', 'sad paper'), DAHL('I would like to see her once more. And then I will help you take her to her mother.', 'sad')], { do: (s) => ((s.f.dahl = 'friend'), (s.heat = 0), (s.f.knows = 1)), next: onward }),
  c_no: more([DAHL('You kicked me, and you lied to me. Why would I believe you now?', 'angry'), DAHL('Good night, conductor. I will find her myself.', 'stern door')], { do: (s) => (s.heat += 2), next: onward }),

  // ---------- one last show ----------
  m_open: scene('show', row('ADA:worry', 'ODILE:warm', 'PIA:calm'), [
    ODILE('Madame Odile and her Vanishing Trunk! I have not done this in eleven years.', 'wide warm'),
    ADA('Does it still work?', 'worry'),
    ODILE('Darling, it never worked. That is why it is called a trick.', 'sly'),
  ], {
    choice: {
      ask: 'The whole dining car is watching. Who goes into the vanishing trunk?',
      options: [
        { t: 'Pia. Hide her in the secret bottom.', tag: 'careful sly', fx: (s) => ((s.f.trunk = 1), (s.heat = 0)), note: 'She is not even slightly afraid.', after: 'Madame Odile made Pia disappear.', to: 'm_pia' },
        { t: 'Inspector Dahl. Ask for a volunteer.', if: is.hunt, tag: 'sly! bold', fx: (s) => (s.f.dahl = 'trunk'), note: 'He is too polite to say no.', after: 'You locked Inspector Dahl in a magic trunk.', to: 'm_dahl' },
        { t: 'Corporal Janek. He looks like he needs some fun.', if: is.law, tag: 'heart sly', fx: (s) => (s.f.janek = 'ally'), note: 'His whole face lights up.', after: 'You put Corporal Janek in the magic show.', to: 'm_janek' },
        { t: 'Me. I want to know how it works.', tag: 'bold', fx: (s) => ((s.f.trunk = 1), s.late++), note: 'You will never tell anybody.', after: 'You climbed into the magic trunk yourself.', to: 'm_ada' },
      ],
    },
  }),
  m_pia: scene('show', row('ODILE:warm', 'PIA:calm', 'ADA:worry'), [ODILE('One. Two. Three. And the girl is gone!', 'wide warm')], { beat: { play: 'vanish', ms: 6500 }, next: 'm_pia2' }),
  m_pia2: scene('show', row('ODILE:sly', 'ADA:shock'), [ADA('Where is she? Odile, the trunk is empty.', 'wide shock'), ODILE('Good. Then the police will think so too.', 'sly'), ODILE('And at the border, darling, we will do it again.', 'warm')], { next: onward }),
  m_dahl: scene('show', row('ODILE:warm', 'DAHL:worry', 'ADA:sly'), [DAHL('I do not see how a man of my size would fit.', 'wide worry')], { beat: { play: 'vanish', ms: 6500 }, next: 'm_dahl2' }),
  m_dahl2: scene('show', row('ODILE:warm', 'ADA:sly'), [
    ADA('And now you bring him back?', 'wide sly'),
    ODILE('Oh no, darling. I lost the key in Vienna.', 'warm'),
    DAHL_OFF('Conductor? Conductor, it is very dark in here.'),
  ], { next: onward }),
  m_janek: scene('show', row('ODILE:warm', 'JANEK:warm', 'ADA:sly'), [JANEK("Is it going to hurt? I don't mind if it hurts.", 'wide warm')], { beat: { play: 'vanish', ms: 6500 }, next: 'm_janek2' }),
  m_janek2: scene('show', row('ODILE:warm', 'JANEK:warm', 'ADA:warm'), [
    JANEK("They clapped! Did you hear? Nobody's ever clapped for me.", 'wide warm'),
    ODILE('Come and work for me, young man. The pay is terrible.', 'warm'),
    JANEK("I'd have to stop being a policeman. Oh. Oh, I'd like that.", 'shock'),
  ], { next: onward }),
  m_ada: scene('show', row('ODILE:warm', 'ADA:afraid', 'PIA:warm'), [ODILE('Breathe out, darling. All the way.', 'wide warm')], { beat: { play: 'vanish', ms: 6500 }, next: 'm_ada2' }),
  m_ada2: scene('show', row('ODILE:sly', 'ADA:shock', 'PIA:warm'), [ADA('There is a second bottom. A whole person fits in there.', 'wide shock'), ODILE('Or a small girl, at a border.', 'sly')], { next: onward }),

  // ---------- cutting the train in half ----------
  u_open: scene('coupling', { ADA: { x: 0.95, f: -1, mood: 'worry', pose: 'reach' } }, [ADA('One iron pin holds this train together. Pull it out, and the back half stays behind.', 'med worry squeak')], {
    action: {
      kind: 'pull', label: 'Pull out the pin!', play: 'uncouple', ms: 7000, need: 0.6, tail: 5600,
      stakes: ['The wrong half goes', 'The police stay behind'],
      okFx: (s) => { s.f.cut = 1; s.heat = 0; if (is.hunt(s)) s.f.dahl = 'cut'; if (is.law(s)) s.f.janek = 'cut'; },
      failFx: (s) => (s.f.wrong = 1),
      okNote: 'The police are getting smaller, and smaller, and smaller.', failNote: 'You pulled out the pin. You are standing on the wrong side of it.',
      after: (s) => (s.f.cut ? 'You left the police behind in half a train.' : 'You unhooked the half of the train that you were standing in.'),
      ok: 'u_ok', fail: 'u_wrong',
    },
  }),
  u_ok: scene('dining', row('ADA:warm', 'ODILE:shock'), [
    ODILE('Ada, darling. Did you just throw away half of the train?', 'wide shock'),
    ADA('Only the half with the police in it.', 'warm'),
    ODILE('And the toilets.', 'stern'),
  ], { next: onward }),
  u_wrong: scene('coupling', (s) => ({ ADA: { x: -1.5, f: 1, mood: 'shock', pose: 'rest' }, PIA: { x: -2.1, f: 1, mood: 'worry', pose: 'rest' }, ...(is.emil(s) ? { EMIL: { x: -2.8, f: 1, mood: 'shock', pose: 'rest' } } : {}) }), [
    PIA('Ada? Why is the engine going away?', 'wide worry whistle'),
    ADA('Because I am an idiot.', 'shock'),
    PIA('We are rolling backwards.', 'calm'),
  ], {
    env: { roll: -0.6, gone: 1 },
    choice: {
      ask: 'Your half of the train is rolling back down the mountain, faster and faster. What do you do?',
      options: [
        { t: 'Jump into the snow with Pia.', tag: 'bold heart', fx: (s) => (s.f.strand = 1), note: 'Three. Two. One.', after: 'You jumped from the runaway carriage.', to: 'j_land' },
        { t: 'Stay on. It has to stop somewhere.', tag: 'careful trust', fx: () => {}, note: 'It is quite a nice view, backwards.', after: 'You stayed on the runaway carriage.', to: 'e_back0' },
      ],
    },
  }),

  // ---------- the engine ----------
  b_open: scene('cab', row('ADA:stern', 'BRUNO:shock'), [
    ADA('Bruno, I am taking over this engine.', 'wide stern'),
    BRUNO('You? You drive like my grandmother, and she is dead.', 'shock'),
    ADA('There is a little girl on board, and they will take her at the border unless we do not stop.', 'worry'),
  ], {
    choice: {
      ask: 'Bruno is standing in front of the controls. What do you do?',
      options: [
        { t: 'Ask him for help.', tag: 'trust honest', fx: (s) => (s.f.bruno = 1), note: 'He has been waiting thirty years for somebody to ask.', after: 'You asked Bruno for help, and he said yes.', to: 'b_yes' },
        { t: 'Take the shovel, and make him do it.', tag: 'bold! steel', fx: (s) => ((s.f.bruno = 1), (s.f.rough = 1)), note: 'It is a very big shovel.', after: 'You took over the engine with a shovel.', to: 'b_shovel' },
        { t: 'Pull the big red lever.', tag: 'bold', fx: () => {}, note: 'There is a sign next to it. You did not read the sign.', after: 'You pulled the big red lever.', to: 'e_lever0' },
      ],
    },
  }),
  b_yes: more([BRUNO('Thirty years I have stopped at that bridge. Nobody ever asked me not to.', 'warm'), BRUNO('Say the word, Ada, and she will go through that barrier like paper.', 'warm whistle')], { next: onward }),
  b_shovel: more([BRUNO('All right, all right! Put down the shovel!', 'afraid'), ADA('We do not stop at the border. Say it.', 'stern'), BRUNO('We do not stop at the border! You could have asked me nicely!', 'worry')], { next: onward }),

  // ---------- the baggage car ----------
  v_open: scene('van', (s) => row('PIA:calm', 'ADA:worry:lamp', is.emil(s) && 'EMIL:calm'), [
    PIA('This box says: DANGER. HALM BRIDGE.', 'wide calm'),
    ADA('They are going to blow up the bridge after the border closes. So that nobody can ever cross again.', 'shock'),
    PIA('It is dark. I cannot read the rest.', 'worry'),
  ], {
    choice: {
      ask: 'You have found a box of dynamite, and it is very dark. What do you do?',
      options: [
        { t: 'Take the dynamite. We may need it.', tag: 'bold wary', fx: (s) => (s.f.dyna = 1), note: 'Twelve sticks. Pia counts them.', after: 'You took a box of dynamite.', to: 'v_took' },
        { t: 'Throw it off the train.', tag: 'careful heart', fx: (s) => ((s.f.lost = 1), s.heat++), note: 'It lands softly. Then it does not.', after: 'You threw the dynamite off the train.', to: 'v_threw' },
        { t: 'Light a match, and read the label.', tag: 'bold', fx: () => {}, note: 'It says: KEEP AWAY FROM FIRE.', after: 'You lit a match next to a box of dynamite.', to: 'e_match0' },
      ],
    },
  }),
  v_took: more([ADA('Nobody runs, nobody jumps, and nobody drops this.', 'med afraid'), (s) => (is.emil(s) ? EMIL('And nobody sneezes.', 'worry') : PIA('I have to sneeze.', 'worry'))], { next: onward }),
  v_threw: scene('van', row('PIA:shock:ears', 'ADA:shock:ears'), [
    PIA('That was very loud.', 'wide shock boom'),
    ADA('That was somebody’s barn, I think.', 'shock'),
    (s) => (is.law(s) || is.hunt(s)) && ADA('And now the police know that somebody is in here.', 'worry'),
  ], { next: onward }),

  // ---------- the passengers ----------
  p_open: scene('dining', { ADA: { x: 0, f: 1, mood: 'stern', pose: 'raise' }, ODILE: { x: 1.4, f: -1, mood: 'calm' } }, [
    ADA('Ladies and gentlemen! There is a nine-year-old girl on this train.', 'wide stern'),
    ADA('The secret police stole her from her mother. Tonight they want to do it again.', 'stern'),
    ODILE('And what do you want from us, darling?', 'calm'),
  ], {
    env: { roll: 1, crowd: 1 },
    choice: {
      ask: 'Forty passengers are staring at you. What do you ask them to do?',
      options: [
        { t: 'Say that every one of you is Pia.', tag: 'trust sly', fx: (s) => ((s.f.crowd = 1), (s.heat = 0)), note: 'The baker stands up first.', after: 'Forty passengers told the police that they were Pia.', to: 'p_all' },
        { t: 'Stand up, and take back the train.', tag: 'bold! honest', fx: (s) => { s.f.crowd = 1; s.f.mutiny = 1; if (is.hunt(s)) s.f.dahl = 'tied'; if (is.law(s)) s.f.janek = 'tied'; }, note: 'Somebody picks up a soup ladle.', after: 'You started a mutiny in the dining car.', to: 'p_mutiny' },
        { t: 'Nothing. I only wanted you to know.', tag: 'honest careful', fx: (s) => { s.f.crowd = 1; s.bond.pia++; s.bond.dahl++; }, note: 'Nobody says anything. Then an old man gives you his coat.', after: 'You told the passengers the truth, and asked for nothing.', to: 'p_know' },
      ],
    },
  }),
  p_all: scene('dining', (s) => row('ODILE:sly', is.law(s) ? 'JANEK:worry' : is.hunt(s) ? 'DAHL:stern' : 'ADA:warm'), [
    (s) => is.law(s) ? [JANEK('Which one of you is Pia?', 'wide worry'), ODILE('I am Pia, darling.', 'sly'), JANEK("Everybody's saying that! The baker says he's Pia! He's got a beard!", 'shock')]
      : is.hunt(s) ? [DAHL('Which one of you has seen Pia?', 'wide stern'), ODILE('I am Pia, darling.', 'sly'), DAHL('Forty people cannot all be my daughter.', 'tired')]
      : [ODILE('From now on we are all called Pia, darling.', 'wide sly'), ADA('Even the baker?', 'warm'), ODILE('The baker most of all.', 'warm')],
  ], { env: { roll: 1, crowd: 1 }, next: onward }),
  p_mutiny: scene('dining', (s) => row('ODILE:angry:raise', s.f.dahl === 'tied' ? 'DAHL:shock' : s.f.janek === 'tied' ? 'JANEK:shock' : 'ADA:shock'), [
    ODILE('To the front, everybody! Bring the spoons!', 'wide angry boom'),
    (s) => s.f.dahl === 'tied' ? [DAHL('You are tying me up with a tablecloth?', 'shock'), ODILE('With a clean one, Inspector. We are not animals.', 'sly')]
      : s.f.janek === 'tied' ? [JANEK("Are you tying me up? With a tablecloth?", 'shock'), ODILE('With a clean one, darling. We are not animals.', 'sly')]
      : [ADA('Odile, there is nobody left to fight.', 'worry'), ODILE('Then we will practise.', 'sly')],
  ], { env: { roll: 1, crowd: 1 }, next: onward }),
  p_know: more([ODILE('My sister had a baby in that prison. They told her it died.', 'cu sad'), ADA('When?', 'shock'), ODILE('Eight years ago, darling.', 'sad')], { next: onward }),

  // ---------- the corporal ----------
  n_open: scene('corridor', row('ADA:warm', 'JANEK:worry'), [
    JANEK("You shouldn't talk to me, miss. I'm on duty.", 'wide worry'),
    ADA('How old are you, Corporal?', 'warm'),
    JANEK("Nineteen. I wanted to be a gardener. But they needed policemen.", 'sad'),
  ], {
    choice: {
      ask: 'Janek is young, cold, and very unhappy. How do you get him on your side?',
      options: [
        { t: 'Tell him the truth about Pia.', tag: 'honest trust', fx: (s) => (s.f.janek = 'ally'), note: 'He takes off his cap to listen.', after: 'You told Janek the truth, and he joined you.', to: 'n_ally' },
        { t: 'Get him drunk, and take his uniform.', tag: 'sly bold', fx: (s) => ((s.f.janek = 'drunk'), (s.f.uniform = 1)), note: 'It takes one glass. One.', after: 'You got Janek drunk, and stole his uniform.', to: 'n_drunk' },
        { t: 'Lock him in the washroom.', tag: 'bold steel', fx: (s) => (s.f.janek = 'locked'), note: 'He says sorry through the door.', after: 'You locked Corporal Janek in the washroom.', to: 'n_locked' },
      ],
    },
  }),
  n_ally: more([JANEK('They took her from her mother? Like a coat?', 'shock'), JANEK("Then I'm not on duty any more, miss. What do you need?", 'warm')], { next: onward }),
  n_drunk: more([JANEK('You are a very nice lady. I love trains. Is it cold in here?', 'med warm'), ADA('You are not wearing any trousers, Corporal.', 'sly'), JANEK('No. I gave them to you.', 'warm')], { next: onward }),
  n_locked: scene('corridor', row('ADA:sly'), [ADA('Corporal? The door is stuck. I will send somebody in the spring.', 'wide sly door')], { next: onward }),

  // ---------- off you go, inspector ----------
  p_shove: scene('side', { ADA: { x: -0.75, f: 1, pose: 'rest', mood: 'stern' }, DAHL: { x: 0.35, f: -1, pose: 'behind', mood: 'calm' } }, [
    DAHL('You wanted to show me something out here, conductor?', 'wide calm door'),
    ADA('Yes. The view.', 'stern'),
  ], {
    action: {
      kind: 'pull', label: 'Push him off!', play: 'shove', ms: 6500, need: 0.65, tail: 4600,
      stakes: ['He holds on', 'He falls off'],
      okFx: (s) => ((s.f.dahl = 'thrown'), (s.heat = 0)), failFx: (s) => ((s.f.taken = 1), (s.bond.dahl -= 2)),
      okNote: 'Inspector Dahl is lying in the snow. His hat is still aboard.', failNote: 'He is much stronger than he looks.',
      after: (s) => (s.f.dahl === 'thrown' ? 'You pushed Inspector Dahl off the train.' : 'Dahl held on, and made you tell him where Pia was.'),
      ok: 'p_gone', fail: 'p_held',
    },
  }),
  p_gone: scene('corridor', { ADA: { x: 0, f: 1, mood: 'shock' } }, [ADA('I pushed a policeman off my train.', 'wide shock'), ADA('He did not even have a ticket.', 'med sly')], { next: onward }),
  p_held: more([DAHL('That was foolish. Now we will go to every door together, until you stop at the right one.', 'med angry')], { do: (s) => (s.f.emil === 'here' ? (s.f.emil = 'cuffed') : 0), next: onward }),

  // ---------- Pia and her father ----------
  h_open: scene('dining', row('PIA:worry', 'DAHL:shock'), [
    DAHL('Pia. Are you hurt? Are you cold?', 'wide shock'),
    PIA('Papa, did you know that I had a mother?', 'worry'),
    DAHL('They told me that she was dead.', 'sad'),
    PIA('You blinked twice.', 'sad'),
  ], {
    choice: {
      ask: 'You are standing at the door. Dahl looks at you, and then at Pia. What do you do?',
      options: [
        { t: 'Say nothing. This is between the two of them.', tag: 'trust careful', fx: (s) => ((s.f.dahl = 'friend'), (s.heat = 0), (s.f.knows = 1)), note: 'It is quiet for a long time.', after: 'You let Pia and her father talk it out.', to: 'h_talk' },
        { t: 'Take her hand, and run while he is crying.', tag: 'wary steel', fx: (s) => ((s.heat += 2), (s.bond.pia -= 2), (s.bond.dahl -= 2)), note: 'She looks back the whole way.', after: 'You took Pia away while her father was crying.', to: 'h_run' },
        { t: 'Leave her with him. He loves her.', tag: 'heart trust', fx: (s) => ((s.f.taken = 1), (s.bond.dahl += 2)), note: 'He puts his coat around her.', after: 'You left Pia with her father.', to: 'h_leave' },
      ],
    },
  }),
  h_talk: more([
    DAHL('I knew. I have always known. I was afraid that you would leave me.', 'sad'),
    PIA('I want to see her. You can come and wave.', 'sad'),
    DAHL('Then I will come and wave.', 'warm'),
  ], { next: onward }),
  h_run: scene('corridor', row('PIA:angry', 'ADA:afraid'), [PIA('He was going to tell me the truth! You did not let him!', 'wide angry door'), ADA('I am trying to save you!', 'worry'), PIA('Nobody asked me.', 'sad')], { next: onward }),
  h_leave: more([DAHL('Thank you, conductor. We will go home in the morning.', 'warm'), PIA('But I did not say goodbye to anybody.', 'worry')], { next: onward }),

  // ---------- the list ----------
  l_open: scene('van', (s) => row('ADA:worry:lamp', is.hunt(s) ? 'DAHL:stern' : is.law(s) ? 'JANEK:angry' : 'PIA:calm'), [
    ADA('Behind the third board. Thirty-one names, in my own handwriting.', 'wide worry'),
    (s) => is.hunt(s) ? DAHL('Give me that paper, conductor.', 'stern door') : is.law(s) ? JANEK('Miss! Put that paper down! That is an order! Sorry!', 'angry door') : PIA('Is my name on it?', 'calm'),
    (s) => !is.hunt(s) && !is.law(s) && ADA('Number fourteen. And next to it, your mother’s.', 'warm'),
  ], { next: (s) => (is.hunt(s) || is.law(s) ? 'l_hold' : 'l_got') }),
  l_hold: scene('van', (s) => ({ ADA: { x: -0.5, f: 1, mood: 'afraid' }, [is.hunt(s) ? 'DAHL' : 'JANEK']: { x: 0.9, f: -1, mood: 'angry' } }), [], {
    action: {
      kind: 'pull', label: 'Hold the door!', play: 'brace', ms: 7000, need: 0.5, tail: 4600,
      stakes: ['He gets the list', 'You keep the list'],
      okFx: (s) => (s.f.list = 1), failFx: (s) => (s.heat += 1),
      okNote: 'The list is safe, inside your coat.', failNote: 'He tears it in two, and drops it out of the window.',
      after: (s) => (s.f.list ? 'You saved the list of 31 stolen babies.' : 'The police destroyed the list of names.'),
      ok: onward, fail: onward,
    },
  }),
  l_got: { do: (s) => (s.f.list = 1), lines: [ADA('One day they will all want to know. Now they can.', 'med stern')], next: onward },

  // ---------- into the snow ----------
  j_jump: scene('side', (s) => row('PIA:worry', 'ADA:afraid', is.emil(s) && 'EMIL:afraid'), [ADA('When I say three. Roll, and do not stop rolling.', 'wide afraid'), PIA('One. Two.', 'worry')], { do: (s) => (s.f.strand = 1), next: 'j_land' }),
  j_land: scene('woods', (s) => row('PIA:warm', 'ADA:tired', is.emil(s) && 'EMIL:tired'), [
    PIA('Three!', 'wide warm thud'),
    ADA('Is anything broken?', 'tired'),
    (s) => (is.emil(s) ? EMIL('Only my pride. And my nose.', 'tired') : PIA('No. Can we do it again?', 'warm')),
  ], { next: onward }),
};
function DAHL_OFF(text) {
  return ['DAHL', text, { cam: 'wide' }]; // a voice from inside the trunk
}
