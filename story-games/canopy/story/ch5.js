'use strict';
// Chapter 5: The River. The flood, the mine landing, the rapids, and Vargas on the water.

const withGrant = (s) => !s.f.handed && !s.f.grantDead;

module.exports = {
  c5_open: {
    ch: 4,
    amb: 'river_flood',
    shot: 'flood_dawn',
    lines: [
      ['TEO', 'Look at it. The Serpa ate the whole forest overnight.', 'flood_dawn', 'river_roar'],
      ['ROSA', 'How far to Itai from here?', 'rosa_river'],
      ['TEO', 'On a normal day, by canoe, one day. On this river? Half a day. If it does not kill us.', 'teo_points'],
      (s) => s.f.samWith && !s.f.samDead && ['SAM', 'Then let us be quick, and let it not kill us.', 'sam_river'],
      (s) =>
        s.f.canoe
          ? ['ROSA', 'Good thing we have a canoe. Everybody in. The box goes in the middle.', 'canoe_launch']
          : [
              ['ROSA', 'We need a boat. Teo, where is the nearest one?', 'rosa_river'],
              ['TEO', "Vargas's landing. Just downstream. Boats, fuel. And guards.", 'teo_points'],
            ],
    ],
    next: 'c5_landing',
  },
  c5_landing: {
    amb: 'landing',
    shot: 'mine_landing',
    lines: [
      ['ROSA', 'There it is. The landing.', 'mine_landing', 'generator'],
      ['TEO', 'Those people carrying sacks. Look at their ankles. Chains.', 'workers_chains', 'chains'],
      ['ROSA', "Children. Some of them are children.", 'workers_kids'],
      (s) => s.f.samTaken && ['TEO', "Rosa. There. Tied to the post. It's Sam!", 'sam_post'],
      (s) =>
        s.f.handed && [
          ['TEO', "And Grant. They're putting him on Vargas's boat.", 'grant_boat'],
          ['GRANT', '...Rosa?', 'grant_sees_rosa'],
        ],
      (s) => !s.f.canoe && ['ROSA', 'Two boats at the end of the dock. One guard. He is asleep.', 'boats_dock'],
    ],
    choice: {
      ask: 'What do you do at the landing?',
      options: [
        {
          t: (s) => (s.f.canoe ? 'Paddle past. Stay quiet.' : 'Steal a boat. Slip away quietly.'),
          fx: (s) => {
            if (!s.f.canoe) (s.f.boat = true), (s.hours += 3);
            if (s.f.samTaken) s.f.samAbandoned = true;
            if (s.f.handed) s.f.grantAbandoned = true;
          },
          note: (s) => (s.f.canoe ? 'Nobody saw you.' : 'A fast boat. Three hours saved.'),
          after: (s) => (s.f.samAbandoned ? 'You slipped past the landing and left Sam tied to the post.' : s.f.grantAbandoned ? 'You slipped past the landing while Grant watched you go.' : 'You slipped past the mine landing without a sound.'),
          to: 'c5_slip',
        },
        {
          t: 'Free the workers.',
          fx: (s) => {
            s.f.freed = true;
            s.hours -= 2;
            s.danger += 2;
            s.bond.teo += 1;
            s.bond.sam += 1;
            if (!s.f.canoe) s.f.boat = true;
            if (s.f.samTaken) (s.f.samTaken = false), (s.f.samWith = true), (s.f.samLeft = false), (s.f.samRescued = true);
            if (s.f.handed) (s.f.handed = false), (s.f.grantRescued = true), (s.bond.grant = 1);
          },
          note: 'Two hours lost. Forty people are free.',
          after: 'You broke the chains at the mine landing and freed forty people.',
          to: 'c5_free',
        },
        {
          t: 'Get Sam out. Just Sam.',
          if: (s) => s.f.samTaken,
          to: 'c5_get_sam',
          after: (s) => (s.f.samDead ? 'You tried to cut Sam loose, and the guards saw you.' : 'You cut Sam loose from the post.'),
        },
        {
          t: 'Get Grant back.',
          if: (s) => s.f.handed,
          to: 'c5_get_grant',
          after: (s) => (s.f.grantDead ? 'You went back for Grant, too late.' : 'You went back for the man you gave away.'),
        },
      ],
    },
  },
  c5_slip: {
    amb: 'river_flood',
    shot: 'slip_past',
    lines: [
      ['ROSA', 'Nobody breathe. Let the current do the work.', 'slip_past', 'water_lap'],
      (s) => s.f.samAbandoned && ['TEO', 'We just left him there. Sam. We left him.', 'teo_tears'],
      (s) => s.f.grantAbandoned && ['ROSA~', "Don't look at him. Don't look back.", 'grant_watches_go'],
    ],
    fx: (s) => (s.f.samAbandoned && (s.f.samDead = true), s.f.grantAbandoned && (s.f.grantDead = true)),
    next: 'c5_drift',
  },
  c5_free: {
    amb: 'landing_riot',
    shot: 'free_workers',
    lines: [
      ['ROSA', 'The key ring. On the guard. Teo, now!', 'teo_keys', 'keys'],
      ['TEO', 'Run! All of you, run! Into the forest!', 'free_workers', 'chains_drop'],
      (s) => s.f.samRescued && ['SAM', 'Rosa! I knew you would come. I told them you would come!', 'sam_freed'],
      (s) => s.f.grantRescued && ['GRANT', 'You came back. Why did you come back?', 'grant_freed'],
      (s) => s.f.grantRescued && ['ROSA', "Don't make me regret it.", 'grant_freed'],
      ['BRITO', 'They are loose! Stop them!', 'brito_landing', 'shots'],
    ],
    next: 'c5_drift',
  },
  c5_get_sam: {
    amb: 'landing',
    shot: 'cut_sam',
    lines: [['ROSA', 'Hold still, Sam. These ropes are wet.', 'cut_sam', 'rope']],
    action: {
      kind: 'mash',
      label: 'CUT THE ROPES',
      ms: 3200,
      stakes: ['They catch you at it', 'Sam is free'],
      need: 0.55,
      ok: 'c5_sam_ok',
      okFx: (s) => ((s.f.samTaken = false), (s.f.samWith = true), (s.f.samLeft = false), (s.f.samRescued = true), (s.bond.sam += 2), (s.danger += 1)),
      fail: 'c5_sam_fail',
      failFx: (s) => ((s.f.samTaken = false), (s.f.samDead = true)),
      okNote: 'Sam is free.',
      failNote: 'The guards saw you.',
    },
  },
  c5_sam_ok: {
    amb: 'landing',
    shot: 'sam_freed',
    lines: [
      ['SAM', 'Oh, my knees. My beautiful knees. Go, go, go!', 'sam_freed'],
      ['ROSA', "Into the boat! Now!", 'boat_escape', 'motor'],
    ],
    fx: (s) => (s.f.boat = s.f.boat || !s.f.canoe),
    next: 'c5_drift',
  },
  c5_sam_fail: {
    amb: 'landing',
    shot: 'sam_shot_post',
    lines: [
      ['BRITO', 'Hey! Get away from him!', 'brito_landing', 'shots'],
      ['SAM', 'Rosa... go. Take the box. Go...', 'sam_shot_post'],
      ['TEO', 'No! Sam! NO!', 'teo_pulled'],
    ],
    fx: (s) => (s.f.boat = s.f.boat || !s.f.canoe),
    next: 'c5_drift',
  },
  c5_get_grant: {
    amb: 'landing',
    shot: 'run_dock',
    lines: [['ROSA', 'Grant! Jump! Jump into the water!', 'run_dock', 'shots']],
    action: {
      kind: 'mash',
      label: 'PULL HIM IN',
      ms: 3200,
      stakes: ['They get him', 'You get him back'],
      need: 0.55,
      ok: 'c5_grant_ok',
      okFx: (s) => ((s.f.handed = false), (s.f.grantRescued = true), (s.bond.grant = 2), (s.danger += 2)),
      fail: 'c5_grant_fail',
      failFx: (s) => ((s.f.grantDead = true), (s.injury.rosa += 1)),
      okNote: 'Grant is back with you.',
      failNote: 'Grant is gone, and you were hit.',
    },
  },
  c5_grant_ok: {
    amb: 'landing',
    shot: 'grant_pulled',
    lines: [
      ['GRANT', 'You came back. You actually came back.', 'grant_pulled', 'splash'],
      ['ROSA', 'I gave you away. I could at least take you back.', 'grant_pulled'],
    ],
    fx: (s) => (s.f.boat = s.f.boat || !s.f.canoe),
    next: 'c5_drift',
  },
  c5_grant_fail: {
    amb: 'landing',
    shot: 'grant_falls_dock',
    lines: [
      ['ROSA', 'Agh!', 'rosa_hit_dock', 'shots'],
      ['GRANT', 'Rosa... the ledger... Marisol...', 'grant_falls_dock'],
      ['TEO', "He's gone. Rosa, he's gone. Get in the boat!", 'teo_pulled'],
    ],
    fx: (s) => (s.f.boat = s.f.boat || !s.f.canoe),
    next: 'c5_drift',
  },
  c5_drift: {
    amb: 'river_calm',
    shot: 'drift_wide',
    lines: [
      ['ROSA~', 'For one hour the river is kind. Nobody talks. The forest slides past like a dream.', 'drift_wide', 'birds_river'],
      ['TEO', 'When I was small, my mother brought me here to watch the river dolphins. Pink ones.', 'teo_drift'],
      ['ROSA', 'Pink dolphins. You are making that up.', 'rosa_drift'],
      ['TEO', 'Look. Over there.', 'pink_dolphin', 'dolphin'],
      ['ROSA', '...I will never call you a liar again.', 'rosa_drift'],
      (s) => s.f.samWith && !s.f.samDead && ['SAM', 'Adaeze would have loved this. She loved anything pink. And anything that splashed.', 'sam_drift'],
      (s) => !s.f.handed && !s.f.grantDead && ['GRANT', 'Six years I lived up here, and I never once looked at it.', 'grant_drift'],
      (s) => s.f.freed && ['TEO', 'Do you think they made it? The people from the landing?', 'teo_drift'],
      (s) => s.f.freed && ['ROSA', 'Some of them. I hope most of them.', 'rosa_drift'],
      (s) => (s.f.samDead || s.f.grantDead) && ['TEO', 'Nobody is talking about what happened at the landing.', 'teo_drift'],
      (s) => (s.f.samDead || s.f.grantDead) && ['ROSA', 'Not yet. Get us home first. Then we talk about it.', 'rosa_drift'],
      ['TEO', 'Rosa. Listen. Hear that roaring?', 'teo_listens_river', 'rapids_far'],
    ],
    next: 'c5_rapids',
  },
  c5_rapids: {
    amb: 'rapids',
    shot: 'rapids_ahead',
    lines: [
      ['TEO', 'Rapids! The whole river is white!', 'rapids_ahead', 'rapids'],
      ['ROSA', 'Hold the box! Hold on to everything!', 'rapids_ride'],
    ],
    action: {
      kind: 'swipe',
      label: 'STEER',
      ms: 5200,
      stakes: ['The box goes overboard', 'The box stays aboard'],
      need: (s) => (s.f.boat ? 0.4 : 0.5),
      ok: 'c5_rapids_ok',
      fail: 'c5_overboard',
      okNote: 'Through the rapids. The box is safe.',
      failNote: 'The box went over the side!',
      after: (s) => (s.f.overboard ? 'The cooler went overboard in the rapids.' : 'You steered through the rapids with the box safe.'),
    },
  },
  c5_rapids_ok: {
    amb: 'river_flood',
    shot: 'rapids_through',
    lines: [['TEO', 'Ha! HA! Did you see that? Did anybody see that?', 'rapids_through', 'water_calm']],
    next: 'c5_chase_check',
  },
  c5_overboard: {
    amb: 'rapids',
    shot: 'cooler_overboard',
    fx: (s) => (s.f.overboard = true),
    lines: [['TEO', 'The box! The box is in the water!', 'cooler_overboard', 'splash']],
    choice: {
      ask: 'The vaccine is in the river!',
      options: [
        {
          t: 'Dive in after it.',
          to: 'c5_dive',
          after: (s) => (s.f.coolerLost ? 'You dove into the flood after the box, and the river kept it.' : 'You dove into the flood and came back up with the box.'),
        },
        {
          t: 'Let it go. Stay in the boat.',
          fx: (s) => (s.f.coolerLost = true),
          note: 'The vaccine is gone.',
          after: 'You let the river take the vaccine.',
          to: 'c5_letgo',
        },
      ],
    },
  },
  c5_dive: {
    amb: 'underwater',
    shot: 'rosa_dives',
    lines: [['ROSA', 'Keep the boat steady!', 'rosa_dives', 'dive']],
    action: {
      kind: 'mash',
      label: 'SWIM',
      ms: 3600,
      stakes: ['The river takes the box', 'You save the box'],
      need: 0.55,
      ok: 'c5_dive_ok',
      okFx: (s) => (s.hours -= 1),
      fail: 'c5_dive_fail',
      failFx: (s) => ((s.f.coolerLost = true), (s.injury.rosa += 1)),
      okNote: 'You saved the box.',
      failNote: 'The river took the box, and nearly took you.',
    },
  },
  c5_dive_ok: {
    amb: 'river_flood',
    shot: 'rosa_cooler_surface',
    lines: [
      ['ROSA', 'Got it! Pull me in! Pull me in!', 'rosa_cooler_surface', 'splash'],
      ['TEO', "You're crazy. You're completely crazy.", 'teo_pulls_rosa'],
    ],
    next: 'c5_chase_check',
  },
  c5_dive_fail: {
    amb: 'river_flood',
    shot: 'rosa_gasping',
    lines: [
      ['TEO', "I've got you! Rosa, breathe! Breathe!", 'rosa_gasping', 'cough'],
      ['ROSA', "It's gone. The box is gone.", 'rosa_gasping'],
    ],
    next: 'c5_chase_check',
  },
  c5_letgo: {
    amb: 'river_flood',
    shot: 'cooler_drifts',
    lines: [
      ['TEO', "No. No, no, no. That was for my mother. That was for everyone!", 'cooler_drifts'],
      ['ROSA', "I couldn't lose you too, Teo.", 'rosa_holds_teo'],
    ],
    next: 'c5_chase_check',
  },
  c5_chase_check: {
    amb: 'river_flood',
    shot: 'river_calm',
    lines: [],
    next: (s) => (s.f.handed && !s.f.hidLedger ? 'c6_open' : 'c5_chase'),
  },
  c5_chase: {
    amb: 'boat_chase',
    shot: 'vargas_boat',
    lines: [
      ['TEO', 'Motor! Behind us! It is Vargas!', 'vargas_boat', 'motor_chase'],
      (s) =>
        s.f.vargasBurned
          ? ['VARGAS', 'You burned my truck, pilot! I am going to enjoy this.', 'vargas_bow']
          : s.f.hidLedger
            ? ['VARGAS', 'The book, pilot. Grant told me everything before the end. Where is my book?', 'vargas_bow']
            : ['VARGAS', 'I was polite, pilot. I gave you every chance.', 'vargas_bow'],
      ['ROSA', "He's faster than us. He'll be on us in a minute.", 'rosa_looks_back'],
      ['TEO', 'Rosa, he has a rifle. He is aiming at the box!', 'vargas_rifle', 'shot_single'],
    ],
    choice: {
      ask: "Vargas's boat is closing in.",
      options: [
        {
          t: 'Throw him the ledger.',
          if: (s) => s.f.ledger === 'rosa' || (s.f.ledger === 'grant' && withGrant(s)),
          fx: (s) => (s.f.ledger = 'river'),
          note: 'Vargas stops for his book. You get away.',
          after: 'You threw the ledger into the river to save yourselves.',
          to: 'c5_throw',
        },
        {
          t: 'Ram his boat.',
          to: 'c5_ram',
          after: (s) => (s.f.vargasDead ? 'You rammed Vargas\'s boat and the river took him.' : 'You tried to ram Vargas\'s boat, and went into the water.'),
        },
        {
          t: 'Hide in the flooded trees.',
          to: 'c5_hide',
          after: (s) => (s.f.hideFail ? 'You hid in the flooded trees, and he found you anyway.' : 'You hid in the flooded trees, and Vargas went past.'),
        },
        {
          t: 'Let Grant go to him.',
          if: (s) => withGrant(s) && !s.f.bound && s.bond.grant >= 2 && s.injury.grant < 3,
          fx: (s) => ((s.f.sacrifice = true), (s.f.vargasDead = true), (s.f.grantDead = true)),
          note: 'Grant made his choice.',
          after: 'You let Grant make his last choice.',
          to: 'c5_grant_goes',
        },
      ],
    },
  },
  c5_throw: {
    amb: 'boat_chase',
    shot: 'ledger_thrown',
    lines: [
      ['ROSA', 'You want it? Go and get it!', 'ledger_thrown', 'splash'],
      ['TEO', "He's stopping! He's stopping for it!", 'vargas_fishes'],
      (s) => withGrant(s) && ['GRANT', 'Six years of my life. Floating down the river.', 'grant_watches_ledger'],
    ],
    next: 'c6_open',
  },
  c5_ram: {
    amb: 'boat_chase',
    shot: 'ram_turn',
    lines: [['ROSA', 'Hold on! We are going straight at him!', 'ram_turn', 'motor_rev']],
    action: {
      kind: 'mash',
      label: 'RAM',
      ms: 3200,
      stakes: ['You go overboard', 'You sink him'],
      need: 0.6,
      ok: 'c5_ram_ok',
      okFx: (s) => (s.f.vargasDead = true),
      fail: 'c5_ram_fail',
      failFx: (s) => {
        if (withGrant(s) && !s.f.bound && s.bond.grant >= 2) (s.f.sacrifice = true), (s.f.grantDead = true), (s.f.grantSaved = true);
        else if (!s.f.teoDead && s.bond.teo >= 3 && s.injury.teo < 2) (s.injury.teo += 2), (s.f.teoSavedRosa = true);
        else s.f.rosaDead = true;
      },
      okNote: 'Vargas went into the flood.',
      failNote: 'You went into the flood.',
    },
  },
  c5_ram_ok: {
    amb: 'boat_chase',
    shot: 'boats_collide',
    lines: [
      ['VARGAS', 'No! NO!', 'boats_collide', 'crash_wood'],
      ['TEO', "He's in the water. The current has him. He's gone.", 'vargas_swept'],
      ['ROSA', 'The jungle kept him.', 'rosa_river'],
    ],
    next: 'c6_open',
  },
  c5_ram_fail: {
    amb: 'underwater',
    shot: 'rosa_overboard',
    lines: [
      ['ROSA', 'Agh!', 'rosa_overboard', 'splash'],
      (s) =>
        s.f.grantSaved
          ? [
              ['GRANT', 'Rosa! Take my hand! Take it!', 'grant_dives'],
              ['GRANT', 'Get her in! Get her in! I am... right behind...', 'grant_pushes_rosa'],
              ['TEO', 'Grant! GRANT!', 'grant_swept'],
            ]
          : s.f.teoSavedRosa
            ? [
                ['TEO', "I've got you! Hold on to me! Hold on!", 'teo_dives'],
                ['ROSA', 'Teo... your arm... you are bleeding...', 'teo_pulls_rosa'],
              ]
            : [
                ['TEO', 'Rosa! ROSA!', 'teo_screams'],
                ['TEO', "She's gone. She went under and she didn't come up.", 'empty_water'],
              ],
    ],
    next: 'c6_open',
  },
  c5_hide: {
    amb: 'flooded_trees',
    shot: 'flooded_trees',
    lines: [['ROSA', 'In there. Under the branches. Not a sound.', 'flooded_trees', 'water_lap']],
    action: {
      kind: 'still',
      label: "DON'T MOVE",
      ms: 4600,
      stakes: ['He finds you', 'He goes past'],
      need: 0.6,
      ok: 'c5_hide_ok',
      fail: 'c5_hide_fail',
      failFx: (s) => {
        s.f.hideFail = true;
        if (!s.f.teoDead) s.injury.teo += 1;
        s.injury.rosa += 1;
        s.hours -= 2;
      },
      okNote: 'Vargas went past.',
      failNote: 'He found you. You fought your way out.',
    },
  },
  c5_hide_ok: {
    amb: 'flooded_trees',
    shot: 'vargas_passes',
    lines: [
      ['VARGAS', 'You cannot hide forever, pilot. This is my river.', 'vargas_passes', 'motor_pass'],
      ['TEO', "...He's gone downstream. Toward Itai.", 'teo_hide'],
    ],
    next: 'c6_open',
  },
  c5_hide_fail: {
    amb: 'boat_chase',
    shot: 'vargas_finds',
    lines: [
      ['VARGAS', 'There you are.', 'vargas_finds', 'shots'],
      ['ROSA', 'Go! Paddle! Through the trees!', 'escape_trees'],
      ['TEO', "We lost him! We lost him. Rosa, you're bleeding.", 'teo_hide'],
    ],
    next: 'c6_open',
  },
  c5_grant_goes: {
    amb: 'boat_chase',
    shot: 'grant_stands',
    lines: [
      ['GRANT', "It's me he wants. It was always me.", 'grant_stands'],
      ['GRANT', 'Tell Emily I built bridges, Rosa. Tell her I built a good one today.', 'grant_goodbye'],
      ['ROSA', 'Grant, no!', 'grant_jumps', 'splash'],
      ['VARGAS', 'Grant! You fool, what are you...', 'grant_wheel', 'struggle'],
      ['TEO', 'The rocks! He is driving them into the rocks!', 'boat_rocks', 'crash_wood'],
    ],
    next: 'c6_open',
  },
};
