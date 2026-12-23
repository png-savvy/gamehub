'use strict';
// Chapter 5: The River. The flood, the landing, one quiet hour, the rapids, and Vargas on the water.
const withGrant = (s) => !s.f.handed && !s.f.grantDead;
const aboard = (s) => (s.f.boat = s.f.boat || !s.f.canoe);

module.exports = {
  c5_open: {
    amb: 'river_flood',
    shot: 'flood_dawn',
    lines: [
      ['TEO', 'That was trees. | Yesterday, all of that was trees.', 'flood_dawn', '', 'shock'],
      ['ROSA', 'How far is Itai?', 'rosa_bank', '', 'stern'],
      ['TEO', "A day, in a canoe. On that? Half a day. | Or ten minutes, and then we're dead.", 'teo_bank', '', 'worry'],
      (s) => s.f.samWith && ['SAM', "I'd prefer the half day.", 'sam_bank', '', 'sly'],
      (s) =>
        s.f.canoe
          ? ['ROSA', 'Get the canoe in. The box goes in the middle.', 'canoe_launch', 'splash', 'stern']
          : [
              ['ROSA', 'We need a boat.', 'rosa_bank', '', 'tired'],
              ['TEO', "There's a landing around the bend. It's Vargas's. He's got boats. | He's got men, too.", 'teo_bank', '', 'worry'],
            ],
    ],
    next: 'c5_landing',
  },
  c5_landing: {
    amb: 'landing',
    shot: 'mine_landing',
    lines: [
      ['ROSA', "Keep down. That's it.", 'mine_landing', '', 'stern'],
      ['TEO', "Look at their feet. | They're chained together.", 'workers_chains', 'chains', 'shock'],
      ['ROSA', "That one's younger than you.", 'workers_chains', '', 'angry'],
      (s) => s.f.samTaken && ['TEO', "That's Sam. Rosa, that's Sam, on the post!", 'sam_post', '', 'shock'],
      (s) => s.f.handed && ['TEO', "There's Grant. They're putting him in Vargas's boat.", 'grant_boat', '', 'worry'],
      (s) => s.f.handed && ['GRANT', '...Rosa?', 'grant_sees_rosa', '', 'shock'],
      (s) => !s.f.canoe && ['ROSA', "Two boats at the end. One guard, and he's asleep.", 'mine_landing', '', 'calm'],
    ],
    choice: {
      ask: 'What do you do at the landing?',
      options: [
        {
          t: (s) => (s.f.canoe ? 'Paddle past, and stay quiet.' : 'Take a boat, and slip away.'),
          fx: (s) => {
            if (!s.f.canoe) (s.f.boat = true), (s.hours += 3);
            if (s.f.samTaken) s.f.samAbandoned = true;
            if (s.f.handed) s.f.grantAbandoned = true;
          },
          note: (s) => (s.f.canoe ? 'Nobody looks up.' : 'A fast boat. Three hours saved.'),
          after: (s) =>
            s.f.samAbandoned ? 'You slipped past the landing, and left Sam tied to a post.' : s.f.grantAbandoned ? 'You slipped past the landing while Grant watched you go.' : 'You slipped past the landing, and left forty people in chains.',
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
            aboard(s);
            if (s.f.samTaken) Object.assign(s.f, { samTaken: false, samWith: true, samLeft: false, postSam: true });
            if (s.f.handed) Object.assign(s.f, { handed: false, grantRescued: true }), (s.bond.grant = 1);
          },
          note: 'Two hours gone. Forty people are running.',
          after: 'You opened the chains at the landing, and forty people ran.',
          to: 'c5_free',
        },
        {
          t: 'Get Sam, and only Sam.',
          if: (s) => s.f.samTaken,
          note: 'The rope is thick, and it is wet.',
          to: 'c5_get_sam',
          after: (s) => (s.f.samShot ? 'You tried to cut Sam loose, and the guards saw you.' : 'You cut Sam loose from the post.'),
        },
        {
          t: 'Get Grant back.',
          if: (s) => s.f.handed,
          note: 'He has already seen you.',
          to: 'c5_get_grant',
          after: (s) => (s.f.grantShot ? 'You went back for the man you gave away, and it was too late.' : 'You went back for the man you gave away.'),
        },
      ],
    },
  },
  c5_slip: {
    amb: 'river_flood',
    shot: 'slip_past',
    fx: (s) => {
      if (s.f.samAbandoned) s.f.samDead = true;
      if (s.f.grantAbandoned) s.f.grantDead = true;
    },
    lines: [
      ['ROSA', "Let the current take us. Don't even breathe.", 'slip_past', 'water_lap', 'afraid'],
      (s) => s.f.samAbandoned && ['TEO', 'He saw us. | Sam saw us go.', 'teo_boat', '', 'sad'],
      (s) => s.f.grantAbandoned && ['ROSA~', "He's still standing there. He's not even shouting.", 'grant_watches_go', '', 'sad'],
      (s) => !s.f.samAbandoned && !s.f.grantAbandoned && ['TEO', 'There were kids on that chain.', 'teo_boat', '', 'sad'],
    ],
    next: 'c5_drift',
  },
  c5_free: {
    amb: 'landing',
    shot: 'free_workers',
    lines: [
      ['ROSA', 'The keys are on his belt. Teo, go!', 'landing_run', 'keys', 'stern'],
      ['TEO', 'Go! Everybody, into the trees! Go!', 'free_workers', 'chains_drop', 'stern'],
      (s) => s.f.postSam && ['SAM', "I told them you'd come. | I was almost sure.", 'sam_freed', '', 'warm'],
      (s) => s.f.grantRescued && ['GRANT', 'You came back. | Why would you come back?', 'grant_freed', '', 'shock'],
      (s) => s.f.grantRescued && ['ROSA', 'Get in the boat before I think about it.', 'grant_freed', '', 'stern'],
      ['BRITO', 'Stop them! Shoot somebody!', 'brito_landing', 'shots', 'angry'],
    ],
    next: 'c5_drift',
  },
  c5_get_sam: {
    amb: 'landing',
    shot: 'cut_sam',
    lines: [['ROSA', "Hold still. The rope's wet.", 'cut_sam', 'rope', 'afraid']],
    action: {
      kind: 'pull',
      label: 'Cut him loose!',
      ms: 5500,
      need: 0.55,
      ok: 'c5_sam_ok',
      okFx: (s) => (Object.assign(s.f, { samTaken: false, samWith: true, samLeft: false, samRescued: true }), (s.bond.sam += 2), (s.danger += 1)),
      fail: 'c5_sam_fail',
      failFx: (s) => Object.assign(s.f, { samTaken: false, samDead: true, samShot: true }),
      okNote: 'The last strand goes.',
      failNote: 'Somebody shouts.',
      after: (s) => (s.f.samShot ? 'You were one cut away from getting Sam out.' : 'You carried Sam down the dock.'),
    },
  },
  c5_sam_ok: {
    amb: 'landing',
    shot: 'sam_freed',
    fx: aboard,
    lines: [
      ['SAM', 'My knees. Oh, my poor knees. Go, go!', 'sam_freed', '', 'shock'],
      ['ROSA', 'In the boat. Now!', 'landing_run', 'shots', 'stern'],
    ],
    next: 'c5_drift',
  },
  c5_sam_fail: {
    amb: 'landing',
    shot: 'sam_post',
    fx: aboard,
    lines: [
      ['BRITO', 'Hey! Get away from him!', 'brito_landing', 'shots', 'angry'],
      ['SAM', 'Leave me, Rosa. | Take it to the children.', 'sam_shot_post', '', 'tired'],
      ['TEO', 'No. No! Sam!', 'landing_run', '', 'afraid'],
    ],
    next: 'c5_drift',
  },
  c5_get_grant: {
    amb: 'landing',
    shot: 'landing_run',
    lines: [['ROSA', 'Grant! Jump!', 'landing_run', 'shots', 'afraid']],
    action: {
      kind: 'pull',
      label: 'Pull him in!',
      ms: 5500,
      need: 0.55,
      ok: 'c5_grant_ok',
      okFx: (s) => (Object.assign(s.f, { handed: false, grantRescued: true }), (s.bond.grant = 2), (s.danger += 2)),
      fail: 'c5_grant_fail',
      failFx: (s) => (Object.assign(s.f, { grantDead: true, grantShot: true }), (s.injury.rosa += 1)),
      okNote: 'You have him by the collar.',
      failNote: 'They were waiting for you to try.',
      after: (s) => (s.f.grantShot ? 'You could not reach Grant in time.' : 'You pulled Grant into the boat by his collar.'),
    },
  },
  c5_grant_ok: {
    amb: 'landing',
    shot: 'grant_freed',
    fx: aboard,
    lines: [
      ['GRANT', 'You gave me away. | And then you came and got me.', 'grant_freed', 'splash', 'shock'],
      ['ROSA', 'I changed my mind. Sit down.', 'grant_freed', '', 'stern'],
    ],
    next: 'c5_drift',
  },
  c5_grant_fail: {
    amb: 'landing',
    shot: 'landing_run',
    fx: aboard,
    lines: [
      ['ROSA', "I'm hit. It's all right. Grant, come on!", 'rosa_landing', 'shots', 'afraid'],
      (s) => (s.f.talkGrant ? ['GRANT', 'Tell Emily it was a bridge.', 'grant_sees_rosa', '', 'sad'] : ['GRANT', "It's all right. | You came back.", 'grant_sees_rosa', '', 'sad']),
      ['TEO', "He's gone. Rosa, he's gone. Get in!", 'teo_landing', '', 'afraid'],
    ],
    next: 'c5_drift',
  },

  // ---------- the quiet hour ----------
  c5_drift: {
    amb: 'river_calm',
    shot: 'drift_wide',
    lines: [
      ['ROSA~', "Nobody's shooting at us. It takes a while to notice.", 'drift_wide', '', 'tired'],
      ['TEO', 'My mother used to bring me here to look for the dolphins. The pink ones.', 'teo_boat', '', 'warm'],
      ['ROSA', "There's no such thing.", 'rosa_boat', '', 'sly'],
      ['TEO', 'Okay. | Then what is that?', 'pink_dolphin', 'dolphin', 'sly'],
      ['ROSA', 'Huh.', 'rosa_boat', '', 'shock'],
      (s) =>
        s.f.samWith &&
        !s.f.samDead &&
        (s.f.talkSam ? ['SAM', 'Adaeze would have jumped in after it.', 'sam_boat', '', 'warm'] : ['SAM', 'Thirty years on this river, and nobody told me they were pink.', 'sam_boat', '', 'warm']),
      (s) => withGrant(s) && ['GRANT', 'Six years up here. I never once looked at the river.', 'grant_boat_calm', '', 'sad'],
      (s) => s.f.toldTeo && ['TEO', "The bank can't take the Gull now.", 'teo_boat', '', 'sly'],
      (s) => s.f.toldTeo && ['ROSA', "They're welcome to come and get her.", 'rosa_boat', '', 'sly'],
      (s) => s.f.hidLetter && ['TEO', "The bank was taking her anyway. Wasn't it? | You could've told me.", 'teo_boat', '', 'sad'],
      (s) => s.f.hidLetter && ['ROSA', "I know. I'm telling you now.", 'rosa_boat', '', 'sad'],
      (s) => s.f.freed && ['TEO', 'Do you think they got away?', 'teo_boat', '', 'worry'],
      (s) => s.f.freed && ['ROSA', 'They were a lot faster than we were.', 'rosa_boat', '', 'warm'],
      (s) => (s.f.samDead || s.f.grantDead) && ['TEO', "So we're just not going to talk about it.", 'teo_boat', '', 'angry'],
      (s) => (s.f.samDead || s.f.grantDead) && ['ROSA', "When this box is on dry land, I'll talk about it all night.", 'rosa_boat', '', 'sad'],
      ['TEO', 'Can you hear that?', 'drift_wide', 'rapids_far', 'worry'],
    ],
    next: 'c5_rapids',
  },
  c5_rapids: {
    amb: 'rapids',
    shot: 'rapids_ahead',
    lines: [
      ['TEO', "Rapids! It's all white!", 'rapids_ahead', 'wave', 'afraid'],
      ['ROSA', 'Get hold of the box! Get hold of everything!', 'rapids_ride', '', 'stern'],
    ],
    action: {
      kind: 'dodge',
      label: 'Steer!',
      ms: 7600,
      need: (s) => (s.f.boat ? 0.4 : 0.5),
      ok: 'c5_rapids_ok',
      okFx: (s) => (s.f.rode = true),
      fail: 'c5_overboard',
      okNote: 'Everybody is still in the boat. So is the box.',
      failNote: 'The boat jumps, and the box goes over the side.',
      after: (s) => (s.f.overboard ? 'The box went overboard in the rapids.' : 'You steered through the rapids without losing anything.'),
    },
  },
  c5_rapids_ok: {
    amb: 'river_flood',
    shot: 'drift_wide',
    lines: [['TEO', 'Ha! Did you see that? | Did anybody see that?', 'teo_boat', '', 'warm']],
    next: 'c5_chase_check',
  },
  c5_overboard: {
    amb: 'rapids',
    shot: 'box_overboard',
    fx: (s) => (s.f.overboard = true),
    lines: [['TEO', "The box! It's in the water!", 'box_overboard', 'splash', 'afraid']],
    choice: {
      ask: 'The vaccine is in the river.',
      options: [
        {
          t: 'Dive in after it.',
          note: 'Rosa is already in the air.',
          to: 'c5_dive',
          after: (s) => (s.f.coolerLost ? 'You dived into the flood after the box, and the river kept it.' : 'You dived into the flood, and came up with the box.'),
        },
        {
          t: 'Let it go. Stay in the boat.',
          fx: (s) => (s.f.coolerLost = true),
          note: 'It goes round the bend without you.',
          after: 'You let the river take the vaccine.',
          to: 'c5_letgo',
        },
      ],
    },
  },
  c5_dive: {
    amb: 'underwater',
    shot: 'rosa_under',
    lines: [['ROSA', 'Hold the boat!', 'box_overboard', 'dive_in', 'stern']],
    action: {
      kind: 'pull',
      label: 'Swim!',
      shot: 'rosa_under',
      ms: 5500,
      need: 0.55,
      ok: 'c5_dive_ok',
      okFx: (s) => (s.hours -= 1),
      fail: 'c5_dive_fail',
      failFx: (s) => ((s.f.coolerLost = true), (s.injury.rosa += 1)),
      okNote: 'One hand on the strap.',
      failNote: 'The strap slides through her fingers.',
      after: (s) => (s.f.coolerLost ? 'Rosa had her hand on the box, and lost it.' : 'Rosa held on to the strap, and it held on to her.'),
    },
  },
  c5_dive_ok: {
    amb: 'river_flood',
    shot: 'rosa_climbs_in',
    lines: [
      ['ROSA', "I've got it! Pull me in!", 'rosa_climbs_in', 'splash', 'afraid'],
      ['TEO', "You're insane. | You're actually insane.", 'teo_boat', '', 'warm'],
    ],
    next: 'c5_chase_check',
  },
  c5_dive_fail: {
    amb: 'river_flood',
    shot: 'rosa_climbs_in',
    lines: [
      ['TEO', 'Breathe. Rosa, come on. Breathe!', 'rosa_climbs_in', 'splash', 'afraid'],
      ['ROSA', "It's gone. | I had my hand on it.", 'rosa_boat', '', 'sad'],
    ],
    next: 'c5_chase_check',
  },
  c5_letgo: {
    amb: 'river_flood',
    shot: 'box_drifts',
    lines: [
      ['TEO', "No. Go back. Go back! That's my mother's!", 'box_drifts', '', 'afraid'],
      ['ROSA', "I'm not losing you for a box, Teo.", 'rosa_boat', '', 'sad'],
    ],
    next: 'c5_chase_check',
  },
  c5_chase_check: { amb: 'river_flood', shot: 'drift_wide', lines: [], next: (s) => (s.f.handed && !s.f.hidLedger ? 'c6_open' : 'c5_chase') },

  // ---------- Vargas ----------
  c5_chase: {
    amb: 'boat_chase',
    shot: 'vargas_boat',
    lines: [
      ['TEO', "There's a motor behind us. | It's him.", 'vargas_boat', 'motor', 'afraid'],
      (s) =>
        s.f.vargasBurned
          ? ['VARGAS', 'That was a new truck, Captain!', 'vargas_bow', '', 'angry']
          : s.f.hidLedger
            ? ['VARGAS', "You told me it burned, Captain. Grant says it didn't.", 'vargas_bow', '', 'sly']
            : s.f.ledger === 'vargas'
              ? ['VARGAS', 'We had an agreement, Captain. You took something back.', 'vargas_bow', '', 'stern']
              : ['VARGAS', 'I did ask you nicely, Captain.', 'vargas_bow', '', 'stern'],
      ['ROSA', "He's faster than we are.", 'rosa_boat', '', 'afraid'],
      (s) => ['TEO', s.f.coolerLost ? "He's got a rifle. Rosa, get down!" : "He's got a rifle. He's aiming at the box!", 'vargas_rifle', 'shot', 'afraid'],
    ],
    choice: {
      ask: 'Vargas is catching up.',
      options: [
        {
          t: 'Throw him the ledger.',
          if: (s) => s.f.ledger === 'rosa' || (s.f.ledger === 'grant' && withGrant(s)),
          fx: (s) => (s.f.ledger = 'river'),
          note: 'A black book, turning over in the air.',
          after: 'You threw the ledger in the river, and Vargas stopped for it.',
          to: 'c5_throw',
        },
        {
          t: 'Turn round, and ram him.',
          note: 'He does not believe it until too late.',
          to: 'c5_ram',
          after: (s) => (s.f.vargasDead && !s.f.sacrifice ? "You rammed Vargas's boat, and the river took him." : "You tried to ram Vargas's boat, and went into the water."),
        },
        {
          t: 'Hide in the flooded trees.',
          note: 'Green, and dark, and very quiet.',
          to: 'c5_hide',
          after: (s) => (s.f.hideFail ? 'You hid in the flooded trees, and he found you.' : 'You hid in the flooded trees, and Vargas went past.'),
        },
        {
          t: 'Let Grant go to him.',
          if: (s) => withGrant(s) && !s.f.bound && s.bond.grant >= 2 && s.injury.grant < 3,
          fx: (s) => Object.assign(s.f, { sacrifice: true, vargasDead: true, grantDead: true }),
          note: 'He is already standing up.',
          after: 'Grant stood up in the boat, and you let him.',
          to: 'c5_grant_goes',
        },
      ],
    },
  },
  c5_throw: {
    amb: 'boat_chase',
    shot: 'ledger_thrown',
    lines: [
      ['ROSA', 'You want it? Go and get it!', 'ledger_thrown', 'splash', 'angry'],
      ['TEO', "He's stopping. | He's actually stopping for it!", 'vargas_boat', '', 'shock'],
      (s) => withGrant(s) && ['GRANT', "That was six years. | It floats. I didn't think it would float.", 'grant_boat_calm', '', 'sad'],
    ],
    next: 'c6_open',
  },
  c5_ram: {
    amb: 'boat_chase',
    shot: 'ram_turn',
    lines: [(s) => ['ROSA', "Hold on. We're going to hit him.", 'ram_turn', s.f.boat ? 'motor' : 'wave', 'stern']],
    action: {
      kind: 'pull',
      label: 'Ram him!',
      ms: 5500,
      need: 0.6,
      ok: 'c5_ram_ok',
      okFx: (s) => (s.f.vargasDead = true),
      fail: 'c5_ram_fail',
      failFx: (s) => {
        if (withGrant(s) && !s.f.bound && s.bond.grant >= 2) Object.assign(s.f, { sacrifice: true, grantDead: true, grantSaved: true });
        else if (s.bond.teo >= 3 && s.injury.teo < 2) (s.injury.teo += 2), (s.f.teoSavedRosa = true);
        else s.f.rosaDead = true;
      },
      okNote: 'His boat comes apart around him.',
      failNote: 'You hit him wrong. Rosa goes over the side.',
      after: (s) => (s.f.rosaDead && !s.f.ramWell ? 'Rosa went into the river, and did not come up.' : s.f.grantSaved ? 'Grant went into the river after Rosa, and only one of them came back.' : s.f.teoSavedRosa ? 'Teo pulled Rosa out of the river, and paid for it.' : 'You broke his boat in half.'),
    },
  },
  c5_ram_ok: {
    amb: 'river_flood',
    shot: 'boats_smash',
    fx: (s) => (s.f.ramWell = true),
    lines: [
      ['VARGAS', 'No, no, no, you stupid...', 'boats_smash', 'crash_wood', 'afraid'],
      ['TEO', "He's in the water. He's not... | I can't see him.", 'boats_smash', '', 'shock'],
      ['TEO', 'My grandmother said she counts what you take.', 'teo_boat', '', 'worry'],
    ],
    next: 'c6_open',
  },
  c5_ram_fail: {
    amb: 'underwater',
    shot: 'rosa_sinks',
    lines: [
      (s) =>
        s.f.grantSaved
          ? [
              ['GRANT', 'Your hand! Give me your hand!', 'grant_dives', 'dive_in', 'afraid'],
              ['GRANT', "Get her in! I'm fine. I'm right behind...", 'grant_pushes', 'splash', 'afraid'],
              ['TEO', 'Grant? | Grant!', 'teo_boat', '', 'shock'],
            ]
          : s.f.teoSavedRosa
            ? [
                ['TEO', "I've got you! I've got you, hold on to me!", 'teo_dives', 'dive_in', 'afraid'],
                ['ROSA', "You're bleeding. | Teo, you're bleeding.", 'rosa_climbs_in', 'splash', 'afraid'],
              ]
            : [
                ['TEO', 'Rosa? | Rosa!', 'teo_boat', 'dive_in', 'afraid'],
                ['TEO', "She went under. | She didn't come up.", 'empty_water', '', 'sad'],
              ],
      ['TEO', "He's turning back. His boat's full of water.", 'teo_boat', '', 'tired'],
    ],
    next: 'c6_open',
  },
  c5_hide: {
    amb: 'flooded_trees',
    shot: 'flooded_trees',
    lines: [['ROSA', 'In there, under the branches. Nobody talks.', 'flooded_trees', 'water_lap', 'afraid']],
    action: {
      kind: 'still',
      label: "Don't move",
      ms: 6000,
      need: 0.6,
      ok: 'c5_hide_ok',
      fail: 'c5_hide_fail',
      failFx: (s) => ((s.f.hideFail = true), (s.injury.teo += 1), (s.injury.rosa += 1), (s.hours -= 2)),
      okNote: 'The motor goes past, and keeps going.',
      failNote: 'The motor stops.',
      after: (s) => (s.f.hideFail ? 'Somebody moved, and Vargas started shooting.' : 'Nobody moved, and nobody breathed.'),
    },
  },
  c5_hide_ok: {
    amb: 'flooded_trees',
    shot: 'vargas_passes',
    lines: [
      ['VARGAS', "It is one river, Captain. It only goes one way.", 'vargas_passes', 'motor', 'calm'],
      ['TEO', "He's gone. | He's gone down toward Itai.", 'teo_trees', '', 'worry'],
    ],
    next: 'c6_open',
  },
  c5_hide_fail: {
    amb: 'boat_chase',
    shot: 'vargas_passes',
    lines: [
      ['VARGAS', 'There you are.', 'vargas_passes', 'shots', 'calm'],
      ['ROSA', 'Through the trees! Paddle!', 'flooded_trees', '', 'afraid'],
      ['TEO', "We've lost him. | Rosa, that's blood. That's yours.", 'teo_trees', '', 'worry'],
    ],
    next: 'c6_open',
  },
  c5_grant_goes: {
    amb: 'boat_chase',
    shot: 'grant_stands',
    lines: [
      ['GRANT', "It's me he wants. It's been me the whole time.", 'grant_stands', '', 'calm'],
      (s) => (s.f.talkGrant ? ['GRANT', 'Tell Emily it was a bridge.', 'grant_stands', '', 'warm'] : ['GRANT', "I've got a daughter in Ohio. Emily. She thinks I build bridges. | Tell her I built one.", 'grant_stands', '', 'warm']),
      ['ROSA', 'Grant, sit down. | Grant!', 'rosa_boat', 'splash', 'shock'],
      ['VARGAS', 'Grant? What are you... let go of the wheel!', 'grant_wheel', '', 'afraid'],
      ['TEO', "The rocks. He's driving them at the rocks!", 'boats_smash', 'crash_wood', 'shock'],
    ],
    next: 'c6_open',
  },
};
