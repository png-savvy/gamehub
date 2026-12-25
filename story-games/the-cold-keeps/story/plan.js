'use strict';
// The Plan: four votes in a row, then the night plays out exactly what was voted. No option is marked as foolish.
// How it resolves (docs/RULES.md has the reasons):
//   bait    heat and self bring it. Noise and cold meat do not.
//   place   the freezer, the brine tanks and the far hut can work. The boiler house is where it sleeps.
//   finish  cold needs the generator; salt works; fire spreads it; gas is useless on something that does not breathe.
//   leave   a hot engine or a hot radio is a dinner bell while it still lives.
const { any, kill, up, mate, NAME } = require('./who');
const brave = (s) => any(s, 'IDRIS', 'TAM', 'HALLORAN');
// Alone, Nell asks herself, and we look at the map instead of a face.
const say = (who, text, mood) => [who, text, who === 'NELL' ? { mood, shot: 'map' } : { mood }];
const pick = (k, v) => (s) => (s.f[k] = v);
const salty = (s) => s.saw.cellar || s.saw.finger || s.saw.shed || s.f.hand === 'salt';
const gone = (s) => s.f.state === 'frozen' || s.f.state === 'salted' || s.f.state === 'ring';
// What became of it, once it has come to the bait.
function trap(s) {
  const { place, finish } = s.f;
  if (finish === 'fire') return 'e_fire';
  if (finish === 'gas') return 'e_gas';
  if (finish === 'freeze') return s.f.dark ? 'e_power' : 'c6_freeze';
  if (finish === 'restart') return 'c6_freeze';
  if (finish === 'salt') return place === 'far' ? 'c6_ring' : 'c6_salt';
  return place === 'tanks' ? 'e_loose' : place === 'freezer' ? 'c6_shut' : 'c6_away';
}
// The last sum: who is with you, what is in you, and what you left behind.
function last(s) {
  const st = s.f.state, l = s.f.leave;
  if (s.taken) return 'e_passenger';
  if (s.f.infected) return 'e_scratch';
  if (s.f.deserted) return 'e_deserter';
  if (!gone(s)) {
    if (l === 'engine') return 'e_engine';
    if (l === 'wait' && st === 'shut') return 'e_thaw';
    if (l === 'wait' && !up(s, 'HALLORAN')) return 'e_frozen';
    if (l === 'row' && !s.f.warned) return 'e_corrigan';
  }
  if (s.f.abandoned) return 'g_counted';
  if (!mate(s)) return 'g_lone';
  if (l === 'wait' && st === 'away') return 'g_ship';
  return { frozen: 'g_frozen', salted: 'g_salt', ring: 'g_ring' }[st] || 'g_tide';
}
module.exports = {
  c5_open: {
    ch: 4, place: 'in', amb: 'room',
    lines: [
      ['NELL', 'Door shut. Lamp off. We sit down, and for once we think.', { shot: 'room', mood: 'stern', fx: 'door' }],
      (s) => (s.f.doctor ? ['HALLORAN', 'Every man here did the sensible thing, Nell. That is how it got eleven of them.', { mood: 'tired' }] : null),
      (s) => (s.taken ? [s.taken, 'We should make a fire. We should all sit round it, and hold hands.', { mood: 'calm' }] : null),
      (s) => (s.taken && mate(s) ? [mate(s), 'You keep saying that.', { mood: 'worry' }] : null),
      ['NELL', 'It is somewhere out there, and it is hungry. Look around. Then we make a plan, and we keep to it.', { shot: 'room', mood: 'stern', fx: 'growl' }],
    ],
    look: { ask: 'Your last chance to look for answers. What is worth your time?', shot: 'room', spots: ['log', 'finger', 'shed', 'radio'], shots: { log: 'log', finger: 'finger', shed: 'shed', radio: 'radio' }, then: 'c5_bait' },
  },
  c5_bait: {
    lines: [['NELL', 'First. It has to be somewhere that we are not. So we have to make it want to go there.', { shot: 'map', mood: 'stern' }]],
    choice: {
      ask: 'The plan, part one. What will bring it?', shot: 'map',
      options: [
        { t: 'Noise. The horn, the cassette player, everything, as loud as it goes.', fx: pick('bait', 'noise'), note: 'You draw a circle on the map, and you write NOISE.', after: 'The bait: noise.', to: 'c5_place' },
        { t: 'Meat. Forty kilos from the cold store, fresh and bloody.', fx: pick('bait', 'meat'), note: 'You draw a circle on the map, and you write MEAT.', after: 'The bait: meat from the cold store.', to: 'c5_place' },
        { t: 'A drum of boiling water, wrapped in blankets.', fx: pick('bait', 'heat'), note: 'You draw a circle on the map, and you write HOT WATER.', after: 'The bait: a drum of boiling water.', to: 'c5_place' },
        { t: 'Me. It wants people, so I will let it see me, and I will run.', fx: pick('bait', 'self'), note: 'You draw a circle on the map, and you write your own name.', after: 'The bait: yourself.', to: 'c5_place' },
      ],
    },
  },
  c5_place: {
    lines: [(s) => say(brave(s), 'And where do we want it, when it comes?', 'stern')],
    choice: {
      ask: 'The plan, part two. Where do you lead it?', shot: 'map',
      options: [
        { t: 'The blast freezer, at the back of the cold store.', fx: pick('place', 'freezer'), note: 'One door. Steel, as thick as your arm.', after: 'The place: the blast freezer.', to: 'c5_finish' },
        { t: 'The brine tanks, under the cutting floor.', fx: pick('place', 'tanks'), note: 'Four metres deep, and open at the top.', after: 'The place: the brine tanks.', to: 'c5_finish' },
        { t: 'The boiler house. Thick walls, and one way in.', fx: pick('place', 'boiler'), note: 'Brick. It was built to hold an explosion.', after: 'The place: the boiler house.', to: 'c5_finish' },
        { t: 'The lookout hut, two miles off, at the far end of the island.', fx: pick('place', 'far'), note: 'A long way to walk in the dark. A long way for it to come back.', after: 'The place: the lookout hut, two miles away.', to: 'c5_finish' },
      ],
    },
  },
  c5_finish: {
    lines: [['NELL', 'So it comes, and it goes inside. What then?', { shot: 'map', mood: 'worry' }]],
    choice: {
      ask: 'The plan, part three. How do you finish it?', shot: 'map',
      options: [
        { t: 'Burn it. Fuel on the floor, and one match.', fx: pick('finish', 'fire'), note: 'Everything burns, if you give it enough.', after: 'The finish: fire.', to: 'c5_leave' },
        { t: 'Open the ammonia pipe, and gas it.', if: (s) => s.f.place !== 'far', fx: pick('finish', 'gas'), note: 'One breath of that will kill a horse.', after: 'The finish: ammonia gas.', to: 'c5_leave' },
        { t: 'Throw the red handle, and freeze it.', if: (s) => s.f.place === 'freezer', fx: pick('finish', 'freeze'), note: 'Ten minutes. You only have to hold the door for ten minutes.', after: 'The finish: the blast handle.', to: 'c5_leave' },
        { t: 'Lock it in, start the generator again, and then throw the red handle.', if: (s) => s.f.place === 'freezer' && s.f.dark && s.saw.meters, fx: pick('finish', 'restart'), note: 'The order matters. You write it on your sleeve.', after: 'The finish: the generator first, and then the blast handle.', to: 'c5_leave' },
        { t: (s) => (s.f.place === 'far' ? 'Salt. Pour a ring of it around the hut, with no gaps.' : 'Salt. Every sack in the shed, all at once.'), if: (s) => salty(s), fx: pick('finish', 'salt'), note: 'Twenty kilos to a sack. You will feel it tomorrow, if there is one.', after: 'The finish: salt.', to: 'c5_leave' },
        { t: 'Do not fight it. Shut the door, and be gone before it gets bored.', fx: pick('finish', 'nothing'), note: 'Nobody calls it brave. Nobody has a better word for it, either.', after: 'The finish: none. You only wanted time.', to: 'c5_leave' },
      ],
    },
  },
  c5_leave: {
    lines: [(s) => say(brave(s), 'Then tell me how we get home.', 'tired')],
    choice: {
      ask: 'The plan, part four. How do you get off the island?', shot: 'map',
      options: [
        { t: 'The Halcyon. Start her engine, and go flat out.', if: (s) => !s.f.idling, fx: pick('leave', 'engine'), note: 'Two hundred horsepower. You could be over the horizon by breakfast.', after: 'The way out: the Halcyon’s engine.', to: 'c6_open' },
        { t: 'The launch with no engine. Row her out at high water.', fx: pick('leave', 'row'), note: 'Four oars, and eleven miles of black water.', after: 'The way out: rowing, on the tide.', to: 'c6_open' },
        { t: 'We do not leave. We lie down in the cold store, and wait for the relief ship.', fx: pick('leave', 'wait'), note: 'Nine o’clock. You have never wanted a morning so much.', after: 'The way out: wait for the relief ship.', to: 'c6_open' },
      ],
    },
  },
  c6_open: {
    ch: 5, place: 'in', amb: 'store',
    lines: [
      (s) => ({
        noise: [['NELL', 'Everything is on. I cannot hear myself think. Now we hide.', { shot: 'player', mood: 'stern', fx: 'horn' }]],
        meat: [['NELL', 'There. Forty kilos. If I were hungry, I would come.', { shot: 'store', mood: 'worry', fx: 'wet' }]],
        heat: [['NELL', 'The lid is on. It is so hot that I cannot hold it through my gloves. Go. Get away from it.', { shot: 'drum', mood: 'stern', fx: 'steam' }]],
        self: [['NELL', 'Coat off. Hat off. I want it to see me coming.', { shot: 'corridor', mood: 'afraid', fx: 'growl' }]],
      })[s.f.bait],
      (s) => (s.f.bait === 'noise' || s.f.bait === 'meat' ? ['NELL', 'Why is it not coming? What is taking so long?', { shot: 'dark', mood: 'worry' }] : null),
    ],
    next: (s) => ({ noise: 'e_horn', meat: 'e_meat', heat: s.f.place === 'boiler' ? 'e_boiler' : 'c6_comes', self: s.f.place === 'boiler' ? 'e_boiler' : s.f.barefoot ? 'c6_numb' : 'c6_run' })[s.f.bait],
  },
  // Boots left in a corridor hours ago, because a frightened man on a tape said so.
  c6_numb: {
    place: 'in', amb: 'nest',
    lines: [
      ['NELL', 'Here! I am here! Look how warm I am!', { shot: 'comes', mood: 'afraid', fx: 'burst' }],
      ['NELL', 'My feet. I left my boots in the corridor. I cannot feel my feet!', { shot: 'comes', mood: 'shock', fx: 'growl' }],
    ],
    next: 'e_run',
  },
  c6_run: {
    place: 'in', amb: 'nest',
    lines: [['NELL', 'Here! I am here! Look how warm I am!', { shot: 'comes', mood: 'afraid', fx: 'burst' }]],
    action: { kind: 'pull', label: 'Run!', ms: 7000, stakes: ['It catches you', 'You get there first'], need: 0.6, shot: 'comes', okNote: 'You feel it touch your hair. Then you are through, and it is not.', failNote: 'You run well. It has more legs than you do.', after: 'You ran, and it ran after you.', ok: (s) => trap(s), fail: 'e_run' },
  },
  c6_comes: {
    place: 'in', amb: 'nest',
    lines: [
      ['NELL', 'There. Do not breathe. There it is.', { shot: 'comes', mood: 'afraid', fx: 'growl' }],
      (s) => (mate(s) ? [mate(s), 'It has got the cook’s face on. It has got all of their faces on.', { shot: 'comes', mood: 'shock', fx: 'wet' }] : null),
      ['NELL', 'It is going to the drum. It is putting its arms round it.', { shot: 'comes', mood: 'shock' }],
    ],
    next: (s) => trap(s),
  },
  c6_freeze: {
    place: 'store', amb: 'store',
    lines: [
      ['NELL', 'It is in. Shut the door. Red handle, now!', { shot: 'freezer', mood: 'stern', fx: 'door' }],
      ['NELL', 'It has worked out what we did. Hold the door!', { shot: 'freezer', mood: 'afraid', fx: 'burst' }],
    ],
    action: { kind: 'pull', label: 'Hold the door for ten minutes!', ms: 8000, stakes: ['The door gives way', 'The door holds'], need: 0.5, shot: 'freezer', okFx: pick('state', 'frozen'), failFx: () => {}, okNote: 'The knocking gets slower. It gets stiff. Then there is one last knock, like a spoon on a glass.', failNote: 'The hinge goes first. Then your wrist.', after: 'You held the freezer door.', ok: 'c6_iced', fail: 'e_door' },
  },
  c6_iced: { place: 'store', lines: [['NELL', 'It froze with its hands up. All of its hands.', { shot: 'iced', mood: 'shock', fx: 'ice' }], ['NELL', 'Leave that switch exactly where it is.', { shot: 'iced', mood: 'stern' }]], next: 'c6_check' },
  c6_salt: {
    place: 'store', amb: 'store',
    lines: [['NELL', 'It is in. Now the salt. All of it, all of it!', { shot: 'comes', mood: 'stern', fx: 'burst' }]],
    action: { kind: 'pull', label: 'Throw the salt!', ms: 8000, stakes: ['Not enough salt', 'You bury it'], need: (s) => (s.f.place === 'tanks' ? 0.5 : 0.75), shot: 'comes', okFx: pick('state', 'salted'), okNote: 'It makes a noise like a kettle. It goes on for a long time, and it gets smaller.', failNote: 'You are one sack short. It climbs out over the empty ones.', after: 'You buried it in salt.', ok: 'c6_salted', fail: 'e_sack' },
  },
  c6_salted: { place: 'store', lines: [['NELL', 'It looks like rope. It looks like a heap of old rope, with teeth in it.', { shot: 'salted', mood: 'shock', fx: 'ice' }]], next: 'c6_check' },
  c6_ring: { place: 'out', amb: 'sea', lines: [['NELL', 'That is the last sack. The ring is closed. Look at it. It puts out one finger, and it pulls it back.', { shot: 'ring', mood: 'shock', fx: 'growl' }]], next: (s) => ((s.f.state = 'ring'), 'c6_check') },
  c6_shut: { place: 'store', lines: [['NELL', 'The bolt is across. It is only eleven below in there. That will slow it down. It will not stop it.', { shot: 'freezer', mood: 'worry', fx: 'door' }]], next: (s) => ((s.f.state = 'shut'), 'c6_check') },
  c6_away: { place: 'out', amb: 'sea', lines: [['NELL', 'It is inside the hut, and we are not. That water will be cold by morning. Walk. Do not run. Do not sweat.', { shot: 'ring', mood: 'stern' }]], next: (s) => ((s.f.state = 'away'), 'c6_check') },
  c6_check: {
    place: 'in', amb: 'room',
    lines: [
      (s) => (up(s, 'HALLORAN') ? ['HALLORAN', 'Before we go any further. The others left somebody out of the count, and it was always somebody they liked.', { mood: 'stern' }] : ['NELL', 'Wait. Before we go any further, I want to look at everybody.', { shot: 'corridor', mood: 'worry' }]),
      (s) => (s.taken ? [s.taken, 'Can we go now? I am so tired of being cold.', { mood: 'calm' }] : null),
    ],
    choice: {
      ask: (s) => (s.taken || mate(s) ? 'You are nearly safe. Who comes with you?' : 'You are nearly safe. Is it only you that is going home?'), shot: 'corridor',
      options: [
        { t: (s) => (s.taken || mate(s) ? 'Everyone. We have earned it. Go.' : 'Just me. I have earned it. Go.'), note: 'You do not look at each other. You just go.', after: 'You counted everyone in, and checked nobody.', to: 'c6_go' },
        { t: 'Hold a cold mirror to every mouth.', if: (s) => (s.taken || mate(s)) && (s.saw.prints || s.saw.poster || s.f.wool || s.f.doctor || s.f.mirror), fx: (s) => ((s.f.found = s.taken), s.taken && kill(s, s.taken)), note: (s) => (s.f.found ? `The glass clouds, and it clouds. For ${NAME[s.f.found]}, it stays clear.` : 'The glass clouds for every one of you.'), after: 'You checked every mouth for breath.', to: (s) => (s.f.found ? 'c6_found' : 'c6_go') },
        { t: 'A bucket of brine. Every bare hand goes in it, mine first.', if: salty, fx: (s) => ((s.f.brine = true), (s.f.found = s.taken), s.taken && kill(s, s.taken), (s.f.drawn = s.f.infected), (s.f.infected = false)), note: (s) => (s.f.drawn ? 'Something in your hand wakes up, and it wants to leave. You let it.' : s.f.found ? `${NAME[s.f.found]} looks at the bucket for a long time.` : 'It stings. It stings for everybody. You have never been so glad.'), after: 'You put every hand in salt water, and your own went first.', to: (s) => (s.f.found ? 'c6_found' : s.f.drawn ? 'c6_drawn' : 'c6_go') },
        { t: 'Nobody. I go by myself, and I trust no one.', if: (s) => s.taken || mate(s), fx: (s) => ((s.f.deserted = !!mate(s)), s.taken && kill(s, s.taken)), note: 'You turn the key on the outside of the door. Somebody says your name.', after: 'You locked the others in, and left alone.', to: 'c6_go' },
      ],
    },
  },
  c6_found: {
    place: 'in', amb: 'dark',
    lines: [['NELL', 'Step away from him. He has not taken a breath since midnight.', { shot: 'taken', mood: 'shock', fx: 'growl' }], (s) => ['NELL', s.f.brine ? 'It came apart when the salt hit it. It was still using his voice.' : 'It just let go of him. He folded up like a coat. It was still using his voice.', { shot: 'remains', mood: 'sad', fx: 'wet' }]],
    next: (s) => (s.f.drawn ? 'c6_drawn' : 'c6_go'),
  },
  c6_drawn: { place: 'in', lines: [['NELL', 'It was all the way up to the elbow. I would have taken that home.', { shot: 'drawn', mood: 'shock', fx: 'wet' }]], next: 'c6_go' },
  c6_go: { next: (s) => (s.f.leave === 'row' && !gone(s) && !s.taken && !s.f.infected && !s.f.deserted ? 'c6_warn' : last(s)) },
  c6_warn: {
    place: 'out', amb: 'sea',
    lines: [['NELL', 'She floats. Get in. Wait. What time is it?', { shot: 'launch', mood: 'worry' }], (s) => [mate(s) || 'NELL', 'Ten past five. The Corrigan lands here at nine, with thirty people on her.', mate(s) ? { mood: 'shock' } : { shot: 'launch', mood: 'shock' }]],
    choice: {
      ask: 'It is still alive. In four hours, thirty people will step onto this jetty.', shot: 'launch',
      options: [
        { t: 'Go. Every minute here could kill us. We will tell someone when we land.', note: 'You push off. Nobody looks back at the jetty.', after: 'You rowed away without warning the relief ship.', to: (s) => last(s) },
        { t: 'Run up to the radio. One minute on the air.', fx: (s) => (s.f.warned = true), note: 'The valves begin to glow.', after: 'You went back to use the radio.', to: 'c6_radio' },
        { t: 'Paint it on the jetty, as big as a house: DO NOT LAND.', fx: (s) => (s.f.warned = true), note: 'There is no paint. There is plenty of blood.', after: 'You wrote a warning on the jetty, in blood.', to: 'c6_painted' },
      ],
    },
  },
  c6_painted: { place: 'out', lines: [['NELL', 'They will read that. God help me, they will read that from a mile out.', { shot: 'painted', mood: 'tired', fx: 'wet' }]], next: (s) => last(s) },
  c6_radio: {
    place: 'in', amb: 'room',
    lines: [['NELL', 'Corrigan, Corrigan. Do not land at Skarn. Do not come ashore. Something is...', { shot: 'radio', mood: 'afraid', fx: 'static' }], ['NELL', 'The snow is sliding off the roof.', { shot: 'radio', mood: 'shock', fx: 'growl' }]],
    action: { kind: 'still', label: 'Lie down in the snow. Be cold. Be nothing.', ms: 9000, stakes: ['It finds you', 'It does not find you'], need: 0.78, shot: 'dark', okNote: 'It takes the radio in its arms, like a child. You crawl.', failNote: 'You are breathing too hard. The snow is melting under your cheek.', after: 'You warned the Corrigan, and it came for the radio.', ok: (s) => last(s), fail: 'e_valves' },
  },
};
