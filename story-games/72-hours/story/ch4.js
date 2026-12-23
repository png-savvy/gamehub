'use strict';
// Chapter 4: Night. A fire or no fire, one honest conversation, and then a very polite man with a lot of torches.
const hurting = (s) => s.injury.teo > 0 || (s.f.samWith && s.injury.sam > 0) || s.injury.grant > 0;
const campAmb = (s) => (s.f.fire ? 'campfire' : 'night_rain');

module.exports = {
  c4_open: {
    amb: 'night_rain',
    shot: 'night_shelter',
    fx: (s) => {
      if (s.f.samLeft && !s.f.samTaken && s.danger >= 3) s.f.samTaken = true;
    },
    lines: [
      ['TEO', "The river's coming up. I can hear it.", 'night_shelter', 'rain_start', 'worry'],
      ['ROSA', "How's the box?", 'rosa_shelter', '', 'tired'],
      (s) => [
        s.f.samWith ? 'SAM' : 'TEO',
        ...(s.hours > 30 ? ["Four degrees. It's doing better than we are.", 'cooler_night_camp', '', 'calm'] : ['Six degrees. | It was four this morning.', 'cooler_night_camp', '', 'worry']),
      ],
      (s) => s.injury.teo > 0 && ['TEO', "I can't stop shaking. It's only the rain.", 'teo_shelter', '', 'tired'],
      (s) => s.injury.grant > 0 && ['GRANT', "It's stopped bleeding. | I think it's stopped.", 'grant_shelter', '', 'tired'],
      (s) =>
        s.f.samWith
          ? ['SAM', "My leg is hot, and the rest of me is cold. That's the wrong way round. I need a fire, Rosa.", 'sam_shelter', '', 'tired']
          : ['GRANT', "I can't feel my feet. Is that bad? | Somebody tell me that's not bad.", 'grant_shelter', '', 'worry'],
      ['ROSA', "A fire's warm. You can also see it for five kilometers.", 'rosa_shelter', '', 'worry'],
    ],
    choice: {
      ask: 'Do you light a fire tonight?',
      options: [
        {
          t: 'Light it. We need to get warm.',
          fx: (s) => ((s.f.fire = true), (s.danger += 1)),
          note: 'Warm, and easy to find.',
          after: 'You lit a fire, and the wounded got through the night.',
          to: 'c4_fire',
        },
        {
          t: 'No fire. Stay hidden.',
          fx: (s) => {
            s.f.coldHurt = hurting(s);
            if (s.injury.teo > 0) s.injury.teo += 1;
            if (s.f.samWith) s.injury.sam += 1;
            if (s.injury.grant > 0) s.injury.grant += 1;
          },
          note: (s) => (s.f.coldHurt ? 'Hidden. The wounded get worse in the cold.' : 'Hidden, and very cold.'),
          after: (s) => (s.f.coldHurt ? 'You camped in the dark, and the wounded got worse.' : 'You camped in the dark, cold and out of sight.'),
          to: 'c4_cold',
        },
      ],
    },
  },
  c4_fire: {
    amb: 'campfire',
    shot: 'campfire',
    lines: [
      ['TEO', "Wet wood, and a bit of seat rubber. I need paper. Grant, give me that map.", 'teo_fire', 'fire_start', 'calm'],
      ['GRANT', 'We need that map.', 'grant_fire', '', 'worry'],
      ['TEO', "There's no road on it. It's a bad map.", 'teo_fire', '', 'sly'],
      ['GRANT', '...Take the map.', 'grant_fire', '', 'tired'],
      ['ROSA', "Oh, that's good. | I forgot I had hands.", 'rosa_fire', '', 'warm'],
    ],
    next: 'c4_talk',
  },
  c4_cold: {
    amb: 'night_rain',
    shot: 'night_shelter',
    lines: [
      ['ROSA', 'Backs to the tree. Everybody close.', 'night_shelter', '', 'stern'],
      ['TEO', "I'll watch. I wouldn't sleep anyway.", 'teo_shelter', '', 'tired'],
      ['GRANT', 'Is that somebody knocking? | No. Those are my teeth.', 'grant_shelter', '', 'worry'],
      ['ROSA', 'Listen to the rain. If we can only hear rain, so can they.', 'rosa_shelter', '', 'calm'],
    ],
    next: 'c4_talk',
  },
  c4_talk: {
    amb: campAmb,
    shot: 'rosa_awake',
    lines: [['ROSA~', "Everybody's asleep, or pretending.", 'rosa_awake', '', 'tired']],
    choice: {
      ask: "Rosa can't sleep. Who does she sit with?",
      options: [
        {
          t: 'Sam',
          if: (s) => s.f.samWith,
          fx: (s) => ((s.bond.sam += 2), (s.f.talkSam = true)),
          note: 'He has not told anybody this in a long time.',
          after: 'You sat up with Sam, and he gave you his notebook.',
          to: 'c4_sam',
        },
        {
          t: 'Teo',
          fx: (s) => ((s.bond.teo += 2), (s.f.talkTeo = true)),
          note: 'He was only pretending.',
          after: 'You sat up with Teo, and promised to teach him to fly.',
          to: 'c4_teo',
        },
        {
          t: 'Grant',
          fx: (s) => ((s.bond.grant += 2), (s.f.talkGrant = true)),
          note: 'He tells you who to trust, and who not to.',
          after: 'You sat up with Grant, and he told you who to give the book to.',
          to: 'c4_grant',
        },
      ],
    },
  },
  c4_sam: {
    amb: campAmb,
    shot: 'talk_sam',
    lines: [
      ['ROSA', 'You could be in a nice hospital, Sam. With a cafeteria.', 'talk_sam', '', 'warm'],
      ['SAM', 'I was, in Lagos. I had a daughter there. Adaeze. She was six, and she had this same fever.', 'talk_sam_close', '', 'calm'],
      ['SAM', 'The vaccine was in a warehouse two hours away. They had the medicine. They had the road. | Nobody had a truck.', 'warehouse', '', 'sad'],
      ['SAM', 'So I became the truck.', 'talk_sam_close', '', 'sad'],
      ['SAM', 'Take my notebook. Every dose is in there, and who gets it, and when.', 'notebook', 'paper', 'calm'],
      ['ROSA', "You'll do it yourself.", 'talk_sam', '', 'stern'],
      ['SAM', 'Of course I will. Take the notebook.', 'talk_sam_close', '', 'warm'],
      ['ROSA', 'What does it mean? Adaeze.', 'talk_sam', '', 'warm'],
      ['SAM', "The king's daughter. | She thought I was the king.", 'talk_sam_close', '', 'sad'],
    ],
    fx: (s) => (s.f.notebook = true),
    next: 'c4_midnight',
  },
  c4_teo: {
    amb: campAmb,
    shot: 'talk_teo',
    lines: [
      ['TEO', 'Are you awake?', 'talk_teo', '', 'calm'],
      ['ROSA', 'No.', 'talk_teo', '', 'tired'],
      ['TEO', 'I want to learn to fly.', 'talk_teo_close', '', 'worry'],
      ['ROSA', 'You saw how that goes.', 'talk_teo', '', 'sly'],
      ['TEO', "I saw you put it in a tree, and nobody died.", 'talk_teo_close', '', 'warm'],
      ['ROSA', "When we get out of this, you sit on the right. I'll teach you everything I know. | It'll take an afternoon.", 'talk_teo', '', 'warm'],
      ['TEO', 'You promise?', 'talk_teo_close', '', 'worry'],
      ['ROSA', 'I promise.', 'talk_teo', '', 'warm'],
      ['TEO', 'Can I name the next plane?', 'talk_teo_close', '', 'warm'],
      ['ROSA', 'What would you call it?', 'talk_teo', '', 'calm'],
      ['TEO', 'The Catfish.', 'talk_teo_close', '', 'sly'],
      ['ROSA', 'Go to sleep, Teo.', 'talk_teo', '', 'warm'],
    ],
    fx: (s) => (s.f.promise = true),
    next: 'c4_midnight',
  },
  c4_grant: {
    amb: campAmb,
    shot: 'talk_grant',
    lines: [
      (s) => s.f.bound && ['ROSA', "Give me your hands. I'm making it looser. Don't thank me.", 'talk_grant', 'rope', 'stern'],
      ['GRANT', "I've got a daughter. Emily. She's nine, and she thinks I build bridges.", 'talk_grant_close', '', 'warm'],
      ['ROSA', 'Why bridges?', 'talk_grant', '', 'calm'],
      ['GRANT', 'She was four. She asked me what I do, and we were on one.', 'bridge', '', 'warm'],
      ['GRANT', "If I don't get out of here, the book goes to Marisol Peña. She's a reporter, in the capital.", 'talk_grant_close', '', 'worry'],
      ['GRANT', 'Not the police. Page twelve is all police.', 'talk_grant_close', '', 'stern'],
      ['ROSA', 'Marisol Peña. Not the police.', 'talk_grant', '', 'calm'],
      ['GRANT', 'And somebody should tell Emily about the bridges. | Whatever you think is best.', 'talk_grant_close', '', 'sad'],
    ],
    fx: (s) => (s.f.journalist = true),
    next: 'c4_midnight',
  },
  c4_midnight: {
    amb: 'night_quiet',
    shot: 'rosa_awake',
    lines: [
      ['ROSA~', "The rain's stopped.", 'rosa_awake', '', 'calm'],
      ['ROSA~', 'So have the frogs.', 'dark_trees', '', 'worry'],
      ['TEO', "Rosa. | There's somebody out there.", 'teo_wakes_rosa', '', 'afraid'],
    ],
    next: 'c4_vargas',
  },
  c4_vargas: {
    amb: 'night_quiet',
    shot: 'flashlights',
    lines: [
      (s) =>
        s.danger >= 3
          ? ['TEO', "Lights. They're all the way round us.", 'flashlights', 'dogs', 'afraid']
          : ['TEO', "Dogs. They're not close. | They're not far.", 'flashlights', 'dogs_far', 'afraid'],
      ['VARGAS', "Good evening, Captain Vega. I am Aurelio Vargas. I apologize for the weather.", 'vargas_intro', '', 'warm'],
      ['VARGAS', 'You have two things of mine. One of them is a book.', 'vargas_close', '', 'calm'],
      (s) => s.f.samTaken && ['VARGAS', 'I have something of yours as well. Your doctor is very polite. He asked for water, and he said please.', 'vargas_close', '', 'sly'],
      (s) => s.f.samTaken && ['TEO', 'Sam.', 'teo_night', '', 'shock'],
      ['VARGAS', 'Send me my accountant and my book, and you may walk to Itai. My men will carry the box for you, if you like.', 'vargas_intro', '', 'warm'],
      ['VARGAS', 'Or keep them. | It is a very big forest, Captain. It keeps things too.', 'vargas_close', '', 'calm'],
      ['ROSA', 'What happens to Grant?', 'rosa_night', '', 'stern'],
      ['VARGAS', 'He worked for me for six years. I would like to talk to him.', 'vargas_close', '', 'calm'],
      ['ROSA', 'Why would you let us go?', 'rosa_night', '', 'worry'],
      ['VARGAS', 'A dead pilot is a story. A story brings policemen I have not met. I do not want a story. I want my book.', 'vargas_close', '', 'stern'],
      (s) => s.f.samWith && ['SAM', "I believe him. | That's what frightens me.", 'sam_night', '', 'worry'],
      (s) =>
        s.f.bound
          ? ['GRANT', "Don't. Please. You know what he means by talk.", 'grant_night', '', 'afraid']
          : ['GRANT', "I'd understand, Rosa. | I'd rather not have to. But I'd understand.", 'grant_night', '', 'sad'],
      ['TEO', 'He talks like that letter from the bank.', 'teo_night', '', 'angry'],
    ],
    choice: {
      ask: 'Vargas wants Grant, and he wants the ledger.',
      options: [
        {
          t: 'Give him Grant and the ledger.',
          fx: (s) => ((s.f.handed = true), (s.f.ledger = 'vargas'), (s.danger = 0), (s.bond.sam -= 1), (s.bond.grant = -3)),
          note: 'The lights go out, one by one.',
          after: 'You gave Grant and the ledger to Vargas.',
          to: 'c4_hand',
        },
        {
          t: 'Give him Grant. Hide the ledger.',
          if: (s) => s.f.ledger === 'rosa',
          fx: (s) => ((s.f.handed = true), (s.f.hidLedger = true), (s.danger = 1), (s.bond.grant = -3)),
          note: 'He has Grant. You have a secret.',
          after: 'You gave Grant to Vargas, and lied about the ledger.',
          to: 'c4_hand',
        },
        {
          t: 'Refuse, and run for the river.',
          fx: (s) => (s.danger += 1),
          note: 'He sighs. Then he waves his men forward.',
          after: 'You refused Vargas, and ran for the river in the dark.',
          to: 'c4_run',
        },
        {
          t: 'Fire the flare into his fuel truck.',
          no: (s) => (s.items.flare ? '' : s.took?.flare ? 'You already fired your only flare.' : 'You left the flare gun in the plane.'),
          fx: (s) => ((s.items.flare = false), (s.f.truckFire = true), (s.danger -= 1)),
          note: 'That was a full tank.',
          after: "You put your only flare through the side of Vargas's fuel truck.",
          to: 'c4_flare',
        },
      ],
    },
  },
  c4_hand: {
    amb: 'night_quiet',
    shot: 'grant_walks',
    fx: (s) => {
      if (s.f.samTaken) Object.assign(s.f, { samTaken: false, samWith: true, samLeft: false, samReleased: true });
    },
    lines: [
      ['ROSA', "I'm sorry.", 'rosa_night', '', 'sad'],
      ['GRANT', "No. | But you will be, I think.", 'grant_walks', '', 'sad'],
      (s) => s.f.hidLedger && ['VARGAS', 'And my book?', 'vargas_close', '', 'calm'],
      (s) => s.f.hidLedger && ['ROSA', 'It burned with the plane.', 'rosa_night', '', 'calm'],
      (s) => s.f.hidLedger && ['VARGAS', 'Did it?', 'vargas_close', '', 'sly'],
      ['VARGAS', 'Walk south, Captain. Nobody will stop you.', 'vargas_grant', '', 'warm'],
      (s) => s.f.samReleased && ['VARGAS', 'And take your doctor. He keeps telling my men to drink more water.', 'vargas_grant', '', 'tired'],
      (s) => s.f.samReleased && ['SAM', 'They should. | Rosa. What did you just do?', 'sam_night', '', 'worry'],
      ['TEO', "We didn't win anything. | Did we?", 'teo_night', '', 'sad'],
    ],
    next: 'c5_open',
  },
  c4_run: {
    amb: 'night_chase',
    shot: 'night_run',
    lines: [['ROSA', 'Get the box. Go, go!', 'night_run', 'shots', 'afraid']],
    action: {
      kind: 'dodge',
      label: 'Run!',
      ms: 7600,
      need: (s) => (s.danger >= 4 ? 0.75 : 0.5),
      ok: 'c4_run_ok',
      fail: 'c4_run_fail',
      failFx: (s) => {
        if (s.f.samWith) s.injury.sam += 2;
        else if (!s.f.bound) s.injury.grant += 2;
        else s.injury.rosa += 1;
      },
      okNote: 'The torches go the wrong way.',
      failNote: 'One of the shots finds somebody.',
      after: (s) => (s.f.runShot ? 'You ran through the dark, and somebody was shot for it.' : 'You outran Vargas in the dark.'),
    },
  },
  c4_run_ok: {
    amb: 'night_quiet',
    shot: 'night_hide',
    lines: [
      ['ROSA', 'Down. Under the roots. Not a sound.', 'night_hide', '', 'afraid'],
      ['TEO', "They've gone past. They're going down to the landing.", 'teo_hide_night', '', 'worry'],
    ],
    next: 'c5_open',
  },
  c4_run_fail: {
    amb: 'night_chase',
    shot: 'night_run',
    fx: (s) => (s.f.runShot = true),
    lines: [
      (s) =>
        s.f.samWith
          ? [
              ['SAM', "I'm hit. Don't stop. Rosa, don't stop!", 'sam_run', 'shots', 'afraid'],
              ['ROSA', 'Teo, take his other arm!', 'night_run', '', 'stern'],
            ]
          : !s.f.bound
            ? [
                ['GRANT', 'My side. Oh, God. My side.', 'grant_run', 'shots', 'afraid'],
                ['ROSA', 'Run now. Bleed later!', 'night_run', '', 'stern'],
              ]
            : [
                ['ROSA', "My shoulder. | I'm fine. Keep going.", 'rosa_run', 'shots', 'afraid'],
                ['TEO', "You're not fine. Lean on me.", 'night_run', '', 'worry'],
              ],
    ],
    next: 'c5_open',
  },
  c4_flare: {
    amb: 'fire_big',
    shot: 'rosa_flare',
    fx: (s) => (s.f.vargasBurned = true),
    lines: [
      ['ROSA', 'You want an answer?', 'rosa_flare', 'flare', 'angry'],
      ['TEO', "The fuel truck. It's going up!", 'truck_burns', 'explosion', 'shock'],
      ['VARGAS', 'Captain! I was being polite!', 'vargas_burning', '', 'angry'],
      ['ROSA', "Now. Run, while they're looking at it!", 'night_run', '', 'stern'],
    ],
    next: 'c5_open',
  },
};
