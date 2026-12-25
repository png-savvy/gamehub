'use strict';
// Chapter 4: Night. Fire or cold, one honest conversation, then Vargas comes calling with an offer.

const hurt = (s) => s.injury.teo > 0 || (s.f.samWith && s.injury.sam > 0) || s.injury.grant > 0;

module.exports = {
  c4_open: {
    ch: 3,
    amb: 'night_rain',
    shot: 'night_shelter',
    fx: (s) => {
      if (s.f.samLeft && !s.f.samTaken && s.danger >= 3) s.f.samTaken = true;
    },
    lines: [
      ['TEO', 'The rain is getting worse. The river will flood by morning.', 'night_shelter', 'rain_heavy'],
      ['ROSA', 'Sam, how long does the box have?', 'cooler_night'],
      (s) => [s.f.samWith ? 'SAM' : 'TEO', s.hours > 30 ? 'The display says it is holding. For now.' : 'It is warmer than it should be. Not much. But warmer.', 'cooler_night_display'],
      (s) => s.injury.teo > 0 && ["TEO", "I can't... stop shaking.", 'teo_shiver'],
      (s) => s.injury.grant > 0 && ['GRANT', 'The bleeding stopped. I think. Mostly.', 'grant_wound'],
      (s) => s.f.samWith && ['SAM', 'My leg is swelling. Fever is coming, I can feel it. We need warmth, Rosa.', 'sam_fever'],
      (s) => !s.f.samWith && ['GRANT', "I'm so cold I can't feel my teeth.", 'grant_cold'],
      ['ROSA', 'A fire is a lighthouse. Anybody within five kilometers will see it.', 'rosa_night'],
    ],
    choice: {
      ask: 'Light a fire tonight?',
      options: [
        {
          t: 'Light it. We need the warmth.',
          fx: (s) => ((s.f.fire = true), (s.danger += 1)),
          note: 'Warm and dry. Visible for miles.',
          after: 'You lit a fire, and the wounded got through the night.',
          to: 'c4_fire',
        },
        {
          t: 'No fire. Stay hidden.',
          fx: (s) => {
            if (s.injury.teo > 0) s.injury.teo += 1;
            if (s.f.samWith) s.injury.sam += 1;
            if (s.injury.grant > 0) s.injury.grant += 1;
          },
          note: (s) => (hurt(s) ? 'Hidden. The wounded get worse in the cold.' : 'Hidden, and freezing.'),
          after: (s) => (hurt(s) ? 'You camped cold and dark, and the wounded got worse.' : 'You camped cold and dark, and stayed hidden.'),
          to: 'c4_cold',
        },
      ],
    },
  },
  c4_fire: {
    amb: 'campfire',
    shot: 'campfire',
    lines: [
      ['TEO', 'Wet wood. Rubber from the seat. Grant, give me your expensive jacket.', 'teo_fire', 'fire_start'],
      ['GRANT', 'You people really hate my clothes.', 'grant_fire'],
      ['ROSA', 'Feel that? Thirty seconds of heat and I am in love with this boy.', 'campfire'],
      ['GRANT', 'For the record, that jacket cost more than my first car.', 'grant_fire'],
      ['TEO', 'For the record, it burns very nicely.', 'teo_fire'],
    ],
    next: 'c4_talk',
  },
  c4_cold: {
    amb: 'night_rain',
    shot: 'cold_camp',
    lines: [
      ['ROSA', 'Close together. Backs to the tree. Share the heat.', 'cold_camp'],
      ['TEO', "I'll keep watch. I can't sleep anyway.", 'teo_watch'],
      ['GRANT', 'I can hear my own teeth. Is that normal? Hearing your own teeth?', 'grant_cold'],
      ['ROSA', 'Shhh. Listen to the forest instead.', 'cold_camp'],
    ],
    next: 'c4_talk',
  },
  c4_talk: {
    amb: (s) => (s.f.fire ? 'campfire' : 'night_rain'),
    shot: (s) => (s.f.fire ? 'campfire_quiet' : 'cold_camp'),
    lines: [['ROSA~', "I can't sleep. Not with all of this in my head.", 'rosa_awake']],
    choice: {
      ask: 'Rosa can\'t sleep. Who does she sit with?',
      options: [
        {
          t: 'Sam',
          if: (s) => s.f.samWith,
          fx: (s) => ((s.bond.sam += 2), (s.f.talkSam = true)),
          note: 'Sam told you something he never tells anyone.',
          after: "You sat with Sam, and he gave you his notebook.",
          to: 'c4_sam',
        },
        {
          t: 'Teo',
          fx: (s) => ((s.bond.teo += 2), (s.f.talkTeo = true)),
          note: 'You made Teo a promise.',
          after: 'You promised Teo flying lessons.',
          to: 'c4_teo',
        },
        {
          t: 'Grant',
          fx: (s) => ((s.bond.grant += 2), (s.f.talkGrant = true)),
          note: 'Grant told you who to trust.',
          after: 'You listened to Grant, and he told you never to trust the police with the ledger.',
          to: 'c4_grant',
        },
      ],
    },
  },
  c4_sam: {
    amb: (s) => (s.f.fire ? 'campfire' : 'night_rain'),
    shot: 'talk_sam',
    lines: [
      ['ROSA', "Why do you do this, Sam? You could be in a nice hospital somewhere. With air conditioning.", 'talk_sam'],
      ['SAM', 'I had a daughter. Adaeze. She had the fever when she was six. In Lagos.', 'talk_sam'],
      ['SAM', 'The vaccine was in a warehouse two hours away. Two hours. Nobody had a truck.', 'sam_closeup'],
      ['SAM', 'So now I am the truck.', 'sam_closeup'],
      ['SAM', 'Take this notebook. The doses, the schedule, everything. If I do not make it, you do it.', 'sam_notebook'],
      ['ROSA', "You're going to make it.", 'talk_sam'],
      ['SAM', 'Of course I am. But take the notebook.', 'sam_notebook'],
      ['ROSA', 'Adaeze. That is a beautiful name.', 'talk_sam'],
      ['SAM', 'It means a king\'s daughter. She was bossy enough to deserve it.', 'sam_closeup'],
    ],
    fx: (s) => (s.f.notebook = true),
    next: 'c4_midnight',
  },
  c4_teo: {
    amb: (s) => (s.f.fire ? 'campfire' : 'night_rain'),
    shot: 'talk_teo',
    lines: [
      ['TEO', 'Can I tell you a secret? I want to fly. Like you.', 'talk_teo'],
      ['ROSA', "Flying is mostly paperwork and fixing carburetors, Teo.", 'talk_teo'],
      ['TEO', "Mama says pilots are crazy. That's why I like you.", 'teo_smile_night'],
      ['ROSA', 'Tell you what. We get out of this, you sit in the right seat. I teach you everything.', 'talk_teo'],
      ['TEO', 'You promise?', 'teo_smile_night'],
      ['ROSA', 'I promise.', 'talk_teo'],
      ['TEO', 'Can I name the next plane?', 'teo_smile_night'],
      ['ROSA', 'Depends. What would you call it?', 'talk_teo'],
      ['TEO', 'The Catfish.', 'teo_smile_night'],
      ['ROSA', 'Absolutely not.', 'talk_teo'],
    ],
    fx: (s) => (s.f.promise = true),
    next: 'c4_midnight',
  },
  c4_grant: {
    amb: (s) => (s.f.fire ? 'campfire' : 'night_rain'),
    shot: 'talk_grant',
    lines: [
      (s) => s.f.bound && ['ROSA', "Hold still. I'm loosening the rope. Just a little.", 'talk_grant'],
      ['GRANT', 'I have a daughter in Ohio. Emily. She thinks I build bridges.', 'talk_grant'],
      ['GRANT', 'I wanted to go home with enough money that she would never need anything. That was the whole plan.', 'grant_closeup'],
      ['GRANT', 'Listen to me. If something happens to me, the ledger goes to Marisol Pena. A journalist in the capital.', 'grant_closeup'],
      ['GRANT', 'Not the police. Never the police. Half of them are in that book.', 'grant_closeup'],
      ['ROSA', 'Marisol Pena. Not the police.', 'talk_grant'],
      ['GRANT', 'And Rosa. Tell Emily I was building a bridge. It is almost true. I was building one out.', 'grant_closeup'],
    ],
    fx: (s) => (s.f.journalist = true),
    next: 'c4_midnight',
  },
  c4_midnight: {
    amb: 'night_quiet',
    shot: 'rosa_cooler_dark',
    lines: [
      ['ROSA~', 'Everyone is asleep. The rain has stopped. Even the monkeys have stopped.', 'rosa_cooler_dark'],
      ['ROSA~', 'Why have the monkeys stopped?', 'dark_trees'],
      ['TEO', 'Rosa. Wake up. Something is out there.', 'teo_wakes_rosa'],
    ],
    next: 'c4_vargas',
  },
  c4_vargas: {
    amb: 'night_dogs',
    shot: 'flashlights',
    lines: [
      (s) =>
        s.danger >= 3
          ? ['TEO', "Lights. All around us. They're everywhere.", 'flashlights', 'dogs']
          : ['TEO', "Dogs. Far off. They're tracking us.", 'teo_listens', 'dogs_far'],
      ['VARGAS', 'Good evening, pilot. My name is Aurelio Vargas. Forgive me for the weather.', 'vargas_intro', 'megaphone'],
      ['VARGAS', 'You have two things that belong to me. A man, and a book.', 'vargas_intro'],
      (s) =>
        s.f.samTaken && [
          ['VARGAS', 'And I have something of yours. Your doctor is my guest tonight. He talks too much.', 'vargas_sam'],
          ['TEO', 'Sam...', 'teo_listens'],
        ],
      ['VARGAS', 'Send me the man and the book, and you may walk to Itai with your little box of medicine. You have my word.', 'vargas_intro'],
      ['VARGAS', 'Keep them, and I am afraid the jungle will keep you.', 'vargas_closeup'],
      ['ROSA', 'And what happens to Grant?', 'rosa_shouts_dark'],
      ['VARGAS', 'Grant and I will have a conversation about loyalty. Nothing you need to watch.', 'vargas_closeup'],
      ['ROSA', 'How do I know you will let us go?', 'rosa_shouts_dark'],
      ['VARGAS', 'Because a dead pilot is a story, and a story brings policemen I have not bought yet. I prefer quiet.', 'vargas_closeup'],
      (s) => s.f.samWith && ['SAM', 'He is telling the truth about that, I think. That is the most frightening part.', 'sam_night'],
      (s) =>
        s.f.bound
          ? ['GRANT', "Rosa. Please. He'll kill me. You know he will.", 'grant_bound_night']
          : ['GRANT', "Rosa... I'll understand. Whatever you choose.", 'grant_night'],
      ['TEO', 'He is lying. Men like him always lie.', 'teo_night'],
    ],
    choice: {
      ask: 'Vargas wants Grant and the ledger.',
      options: [
        {
          t: 'Give him Grant and the ledger.',
          fx: (s) => ((s.f.handed = true), (s.f.ledger = 'vargas'), (s.danger = 0), (s.bond.sam -= 1), (s.bond.grant = -3)),
          note: 'Vargas will leave you alone. Grant is his.',
          after: 'You gave Grant and the ledger to Vargas.',
          to: 'c4_hand',
        },
        {
          t: 'Give him Grant. Hide the ledger.',
          if: (s) => s.f.ledger === 'rosa',
          fx: (s) => ((s.f.handed = true), (s.f.hidLedger = true), (s.danger = 1), (s.bond.grant = -3)),
          note: 'Grant is his. You kept the ledger.',
          after: 'You gave Grant to Vargas but kept his ledger hidden.',
          to: 'c4_hand',
        },
        {
          t: 'Refuse. Run for the river.',
          fx: (s) => (s.danger += 1),
          note: 'Vargas is coming for you.',
          after: 'You refused Vargas and ran for the river in the dark.',
          to: 'c4_run',
        },
        {
          t: 'Fire the flare into his fuel truck.',
          if: (s) => s.items.flare,
          fx: (s) => ((s.items.flare = false), (s.f.truckFire = true), (s.danger -= 1)),
          note: "Vargas's truck is burning. He is furious.",
          after: "You set Vargas's fuel truck on fire with your only flare.",
          to: 'c4_flare',
        },
      ],
    },
  },
  c4_hand: {
    amb: 'night_dogs',
    shot: 'grant_walks',
    lines: [
      ['ROSA', "I'm sorry, Grant.", 'rosa_cant_look'],
      ['GRANT', "No, you're not. But you will be.", 'grant_walks'],
      ['VARGAS', 'A wise woman. Walk south, pilot. Nobody will touch you.', 'vargas_grant'],
      (s) =>
        s.f.samReleased && [
          ['VARGAS', 'And take your doctor. He was eating all my bread.', 'sam_released'],
          ['SAM', 'Rosa! Teo! Oh, thank God.', 'sam_released'],
        ],
      ['TEO', "We didn't do anything good tonight.", 'teo_night'],
    ],
    fx: (s) => {
      if (s.f.samTaken) (s.f.samTaken = false), (s.f.samWith = true), (s.f.samLeft = false), (s.f.samReleased = true);
    },
    next: 'c5_open',
  },
  c4_run: {
    amb: 'night_chase',
    shot: 'night_run',
    lines: [['ROSA', 'Grab the box. Go! Go!', 'night_run', 'shots']],
    action: {
      kind: 'swipe',
      label: 'RUN',
      ms: 4800,
      stakes: ['Somebody is shot', 'You lose them'],
      need: (s) => (s.danger >= 4 ? 0.75 : 0.5),
      ok: 'c4_run_ok',
      fail: 'c4_run_fail',
      failFx: (s) => {
        if (s.f.samWith) s.injury.sam += 2;
        else if (!s.f.bound) s.injury.grant += 2;
        else s.injury.rosa += 1;
      },
      okNote: 'You lost them in the dark.',
      failNote: 'They caught up. Someone was shot.',
      after: (s) => (s.f.runShot ? 'You ran through the dark, and someone paid for it.' : 'You outran Vargas in the dark.'),
    },
  },
  c4_run_ok: {
    amb: 'night_rain',
    shot: 'night_hide',
    lines: [
      ['ROSA', 'Down. Here, under the roots. Nobody move.', 'night_hide', 'rain_heavy'],
      ['TEO', "...They went past. They're heading for the river landing.", 'teo_night'],
    ],
    next: 'c5_open',
  },
  c4_run_fail: {
    amb: 'night_chase',
    shot: 'night_shot',
    fx: (s) => (s.f.runShot = true),
    lines: [
      (s) =>
        s.f.samWith
          ? [
              ['SAM', 'Ah! Rosa... I am hit. Keep going. Keep going!', 'sam_shot', 'shots'],
              ['ROSA', 'Not without you. Teo, under his arm. Move!', 'carry_sam_night'],
            ]
          : !s.f.bound
            ? [
                ['GRANT', "Agh! My side. I'm hit!", 'grant_shot_night', 'shots'],
                ['ROSA', 'Keep running! Grant, keep running!', 'night_run'],
              ]
            : [
                ['ROSA', 'Agh! My shoulder...', 'rosa_shot', 'shots'],
                ['TEO', "Rosa! Lean on me. I've got you.", 'teo_carries_rosa'],
              ],
    ],
    next: 'c5_open',
  },
  c4_flare: {
    amb: 'fire_big',
    shot: 'truck_explodes',
    lines: [
      ['ROSA', "Here's my answer, Vargas!", 'rosa_fires_flare', 'flare'],
      ['TEO', 'The fuel truck! It is going up!', 'truck_explodes', 'explosion'],
      ['VARGAS', 'You will regret that, pilot. Every minute you have left!', 'vargas_burning'],
      ['ROSA', 'Run! While they are busy!', 'night_run'],
    ],
    fx: (s) => (s.f.vargasBurned = true),
    next: 'c5_open',
  },
};
