'use strict';
// Chapter 2: The Crash. The Gull hangs in a giant tree. Save who you can, take what you can, decide about Sam.

module.exports = {
  c2_wake: {
    ch: 1,
    amb: 'canopy',
    shot: 'wake_blur',
    lines: [
      ['TEO', 'Rosa. Rosa! Wake up!', 'teo_shakes', 'creak'],
      ['ROSA', "I'm up. I'm... Teo. Are you hurt?", 'wake_blur'],
      ['TEO', "Just my head. It's fine. It's a hard head.", 'teo_shakes'],
      ['ROSA', "We're in a tree.", 'wreck_tree'],
      ['TEO', "We're in a very tall tree.", 'wreck_tree'],
      (s) => s.f.hardCrash && ['SAM', 'Everyone... talk to me. My leg is broken. Very badly, I think.', 'sam_leg'],
      (s) => !s.f.hardCrash && ['SAM', 'Is everybody talking? Good. My leg is broken, I think. Only a little.', 'sam_leg'],
      (s) => (s.f.doubleStrap ? ['TEO', 'The vaccine! One strap is still holding, but the box is sliding!', 'cooler_slide', 'scrape'] : ['TEO', 'The vaccine! The straps snapped!', 'cooler_slide', 'scrape']),
      ['ROSA', "And Grant's pinned under the seat. He isn't moving.", 'grant_pinned'],
      ['SAM', 'Rosa, the plane is slipping. You have time for one.', 'wreck_tree', 'creak_big'],
    ],
    choice: {
      ask: 'The plane is slipping. Who do you save first?',
      options: [
        {
          t: 'Grab the vaccine.',
          fx: (s) => ((s.f.caseFell = true), (s.bond.grant -= 1), (s.bond.teo += 1)),
          note: 'The box is safe. Grant lost his case.',
          after: 'You saved the vaccine first, and Grant watched his case fall.',
          to: 'c2_cooler',
        },
        {
          t: 'Free Grant.',
          fx: (s) => ((s.f.coolerCracked = true), (s.hours -= 8), (s.bond.grant += 2), (s.bond.teo -= 1)),
          note: 'Grant owes you his life. The box cracked: eight hours gone.',
          after: 'You saved Grant before the vaccine, and the box cracked open on the ground.',
          to: 'c2_grant',
        },
        {
          t: 'Send Teo for the box. Free Grant yourself.',
          to: 'c2_both',
          after: (s) => (s.f.teoArm ? 'You sent Teo for the box, and he broke his arm saving it.' : 'You sent Teo for the box, and he caught it in time.'),
        },
      ],
    },
  },
  c2_cooler: {
    amb: 'canopy',
    shot: 'rosa_catches_cooler',
    lines: [
      ['ROSA', "Got it! I've got it!", 'rosa_catches_cooler', 'grab'],
      ['GRANT', 'No... no, no. The case!', 'case_falls', 'fall_crash'],
      ['ROSA', "Forget your case, Grant. You're alive.", 'rosa_frees_grant'],
    ],
    next: 'c2_down',
  },
  c2_grant: {
    amb: 'canopy',
    shot: 'rosa_frees_grant',
    lines: [
      ['ROSA', 'Come on. Come on. Grant, wake up!', 'rosa_frees_grant', 'metal'],
      ['GRANT', 'What... where am I?', 'grant_wakes'],
      ['TEO', 'The vaccine! It fell!', 'cooler_falls', 'fall_crash'],
      ['SAM', 'Go. Go and see if the box held.', 'sam_leg'],
    ],
    next: 'c2_down',
  },
  c2_both: {
    amb: 'canopy',
    shot: 'teo_lunges',
    lines: [['ROSA', 'Teo, the box! I have Grant!', 'teo_lunges', 'scrape']],
    action: {
      kind: 'tap',
      label: 'CATCH HIM',
      ms: 2600,
      stakes: ['Teo gets hurt', 'You catch him'],
      need: 0.5,
      ok: 'c2_both_ok',
      okFx: (s) => (s.bond.teo += 2),
      fail: 'c2_both_fail',
      failFx: (s) => ((s.f.teoArm = true), (s.injury.teo += 1), (s.bond.teo += 1)),
      okNote: 'Everyone made it. Teo trusts you completely.',
      failNote: 'Teo saved the box but broke his arm.',
    },
  },
  c2_both_ok: {
    amb: 'canopy',
    shot: 'teo_hanging',
    lines: [
      ['ROSA', "I've got you. I've got you. Don't let go.", 'teo_hanging'],
      ['TEO', "I'm not letting go of anything!", 'teo_hanging'],
      ['GRANT', 'What... is happening...', 'grant_wakes'],
    ],
    next: 'c2_down',
  },
  c2_both_fail: {
    amb: 'canopy',
    shot: 'teo_falls',
    lines: [
      ['TEO', "Aah! My arm! I'm okay. The box is okay!", 'teo_falls', 'fall_crash'],
      ['ROSA', "Don't move. I'm coming down to you.", 'rosa_looks_down'],
    ],
    next: 'c2_down',
  },
  c2_down: {
    amb: 'jungle_day',
    shot: 'climb_down',
    lines: [
      ['ROSA', 'Easy. Easy. Sam, you are almost down.', 'climb_down'],
      ['SAM', 'I have delivered four hundred babies. Not one of them complained as much as I am about to.', 'sam_lowered'],
      (s) =>
        s.f.coolerCracked
          ? [
              ['SAM', "The lid cracked. I can tape it, but we've lost cold. Maybe eight hours.", 'cooler_cracked', 'tape'],
            ]
          : [['SAM', 'Four degrees. The box is fine. God bless cheap plastic.', 'cooler_display_forest']],
      (s) =>
        s.f.caseFell && [
          ['TEO', "Rosa. Grant's case. It burst open.", 'case_burst'],
          ['ROSA', "Those aren't rocks.", 'case_burst'],
          ['TEO', 'Money. And a book full of names.', 'ledger_closeup'],
        ],
    ],
    fx: (s) => s.f.caseFell && (s.f.sawLedger = true),
    next: 'c2_guilt',
  },
  c2_guilt: {
    amb: 'jungle_day',
    shot: 'rosa_sits_roots',
    lines: [
      (s) =>
        s.f.rushed
          ? ['ROSA', 'Luz told me to wait. I flew us straight into it. This is on me.', 'rosa_sits_roots']
          : ['ROSA', 'I skipped the engine check. Twice this month. To save money. This is on me.', 'rosa_sits_roots'],
      ['TEO', 'You landed a plane in a tree, Rosa. Nobody died. My uncle would call that a good day.', 'teo_sits_rosa'],
      ['ROSA', 'Your uncle was eaten by a catfish.', 'teo_sits_rosa'],
      ['TEO', 'And he still had good days.', 'teo_sits_rosa'],
      ['SAM', 'Enough. Guilt is heavy, and we have a long way to carry everything else.', 'sam_leg_ground'],
    ],
    next: 'c2_search',
  },
  c2_search: {
    amb: 'jungle_day',
    shot: 'wreck_ground',
    lines: [
      ['ROSA', 'That plane is coming down any minute. We can grab two things before it does.', 'wreck_ground', 'creak'],
    ],
    search: {
      ask: 'Grab two things from the wreck.',
      picks: 2,
      leave: "That's enough. Get clear.",
      spots: [
        {
          id: 'radio',
          t: 'The handheld radio',
          fx: (s) => (s.items.radio = true),
          lines: [
            ['ROSA', 'The handheld radio. Cracked, but it powers on.', 'item_radio', 'radio_on'],
            ['ROSA', 'Lume, this is Gull. We are down, four alive. Luz, if you can hear me...', 'rosa_radio_forest', 'static'],
            ['ROSA', 'Nothing. Too far, or too many trees. Luz might hear us later. So might anybody else.', 'item_radio'],
          ],
        },
        {
          id: 'flare',
          t: 'The flare gun',
          fx: (s) => (s.items.flare = true),
          lines: [['ROSA', 'Flare gun. One shell. Better make it count.', 'item_flare', 'click']],
        },
        {
          id: 'machete',
          t: 'The machete',
          fx: (s) => (s.items.machete = true),
          lines: [['TEO', 'A machete! Now we can actually walk through this place.', 'item_machete', 'blade']],
        },
        {
          id: 'medkit',
          t: 'The first aid kit',
          fx: (s) => (s.items.medkit = true),
          lines: [['SAM', 'Bandages. Antibiotics. Oh, you beautiful box.', 'item_medkit', 'zip']],
        },
        {
          id: 'case',
          t: "Grant's silver case",
          if: (s) => !s.f.caseFell && !s.f.sawLedger,
          fx: (s) => (s.f.sawLedger = true),
          lines: [
            ['ROSA', 'Locked. Not anymore.', 'case_pry', 'latch'],
            ['ROSA', 'Cash. Bundles of it. And a black book full of names and numbers.', 'ledger_closeup'],
          ],
        },
      ],
      then: 'c2_fall',
    },
  },
  c2_fall: {
    amb: 'jungle_day',
    shot: 'plane_falls',
    lines: [
      ['TEO', 'Move! Move!', 'plane_falls', 'plane_crash'],
      ['GRANT', 'Where... where are we?', 'grant_shaken'],
      ['ROSA', 'Sixty kilometers from Itai. No roads. One river.', 'rosa_compass'],
      (s) =>
        s.f.sawLedger
          ? [
              ['ROSA', 'And you have some explaining to do.', 'rosa_compass'],
              ['GRANT', 'Later. I promise. Right now we have to move. People will come to look at a crash.', 'grant_shaken'],
              ['TEO', 'Rescue people?', 'teo_arm'],
              ['GRANT', 'No. Not rescue people.', 'grant_shaken'],
            ]
          : [['GRANT', 'We have to move. People will come to look at a crash. Not the friendly kind.', 'grant_shaken']],
      ['SAM', "Rosa. I can't walk sixty kilometers on this leg.", 'sam_splint'],
      ['SAM', 'Leave me here with water. Take the box to Itai. Send somebody back for me.', 'sam_splint'],
      ['TEO', 'No. Absolutely not.', 'teo_arm'],
    ],
    choice: {
      ask: "Sam can't walk. What do you do?",
      options: [
        {
          t: 'We carry him. All of us.',
          fx: (s) => ((s.f.samWith = true), (s.hours -= 6), (s.bond.sam += 1), (s.bond.teo += 1)),
          note: 'Six hours slower. Nobody gets left behind.',
          after: 'You carried Sam through the jungle, and it cost you six hours.',
          to: 'c2_carry',
        },
        {
          t: 'Cut poles. Build a stretcher.',
          if: (s) => s.items.machete,
          fx: (s) => ((s.f.samWith = true), (s.hours -= 3), (s.bond.sam += 2)),
          note: 'Three hours slower. Sam is grateful.',
          after: 'You built Sam a stretcher with the machete.',
          to: 'c2_stretcher',
        },
        {
          t: 'Leave him with supplies. Send help.',
          fx: (s) => ((s.f.samLeft = true), (s.bond.teo -= 2), (s.bond.sam += 1)),
          note: "Faster. Teo can't believe you did it.",
          after: 'You left Sam alone at the wreck.',
          to: 'c2_leave',
        },
      ],
    },
  },
  c2_carry: {
    amb: 'jungle_day',
    shot: 'carry_sam',
    lines: [
      ['ROSA', "Nobody's getting left behind. Teo, take his left arm. Grant, his right.", 'carry_sam'],
      ['GRANT', 'I have a bad back.', 'grant_complain'],
      ['ROSA', 'And I have a crashed plane. Lift.', 'carry_sam'],
      ['SAM', 'You are all fools. Thank you.', 'sam_smile'],
    ],
    next: 'c2_night',
  },
  c2_stretcher: {
    amb: 'jungle_day',
    shot: 'build_stretcher',
    lines: [
      ['TEO', 'Two poles, and the seat covers between them. My grandfather carried a pig like this once.', 'build_stretcher', 'chop'],
      ['SAM', 'And did the pig enjoy it?', 'sam_stretcher'],
      ['TEO', "We ate the pig, Doctor Sam. It didn't get a vote.", 'build_stretcher'],
    ],
    next: 'c2_night',
  },
  c2_leave: {
    amb: 'jungle_day',
    shot: 'sam_alone',
    lines: [
      ['ROSA', "Water, food, my jacket. We'll send someone back. I swear it.", 'sam_alone'],
      (s) => s.f.samKit && ['ROSA', 'Keep the first aid kit. You know how to use it better than I do.', 'sam_alone'],
      (s) => s.f.samRadio && ['ROSA', 'And the radio stays with you. If you hear Luz, you shout.', 'sam_alone'],
      ['TEO', "We don't leave people in the forest, Rosa. We don't do that.", 'teo_angry'],
      ['SAM', 'Teo. Listen to me. Your mother needs that box more than she needs me.', 'sam_alone'],
    ],
    fx: (s) => {
      if (s.items.medkit) (s.items.medkit = false), (s.f.samKit = true);
      if (s.items.radio) (s.items.radio = false), (s.f.samRadio = true);
    },
    next: 'c2_night',
  },
  c2_night: {
    amb: 'night_jungle',
    shot: 'roots_night',
    lines: [
      ['GRANT', 'What is that noise? That screaming?', 'roots_night', 'howlers'],
      ['TEO', 'Howler monkeys. They are saying this is their tree.', 'teo_night_roots'],
      ['GRANT', 'Tell them they can have it.', 'grant_night_roots'],
      ['TEO', 'My grandmother says the forest has a mother. The Mother of the River. She watches everyone who walks here.', 'teo_night_roots'],
      ['TEO', 'If you take more than you need, she takes something back.', 'teo_legend'],
      (s) => s.f.samWith && ['SAM', 'Your grandmother would have made an excellent doctor.', 'sam_night_roots'],
      (s) => !s.f.samWith && ['ROSA', 'Sam is sleeping alone back there tonight. Your mother of the river had better watch him.', 'rosa_night_roots'],
      ['ROSA', 'Sleep. All of you. We walk at first light.', 'rosa_night_roots'],
      ['ROSA~', 'Seventy-two hours. Less now. Much less.', 'cooler_night'],
    ],
    next: 'c3_open',
  },
};
