'use strict';
// Chapter 3: The Green. Pick a way to the river, survive what lives there, and learn what Grant is running from.

module.exports = {
  c3_open: {
    ch: 2,
    amb: 'jungle_morning',
    shot: 'roots_dawn',
    lines: [
      (s) =>
        s.f.samLeft && [
          ['SAM', 'Go! And Teo, tell your mother I am still coming for that soup.', 'sam_waves'],
          ['TEO', "...I'll tell her.", 'teo_looks_back'],
        ],
      ['TEO', 'Grant. Before you step anywhere, look down. That line on the ground? Ants. Bullet ants.', 'bullet_ants'],
      ['GRANT', 'Why are they called bullet ants?', 'grant_ants'],
      ['TEO', 'You will find out exactly once.', 'teo_grin_morning'],
      ['ROSA', 'Teo. The map. Please.', 'rosa_crouch'],
      ['TEO', "Okay. We're here. The Serpa is east of us. It runs south, all the way to Itai.", 'teo_dirt_map'],
      ['TEO', 'There are three ways to the river.', 'teo_dirt_map'],
      ['TEO', 'We follow this creek down. Fast. But there are caimans. Big ones.', 'route_creek'],
      ['TEO', 'Or we climb the ridge. Slow, but safe. And you can see everything from the top.', 'route_ridge'],
      ['GRANT', 'Or the old logging road. It runs straight to the river.', 'route_road'],
      ['TEO', "It also runs straight past Vargas's mine.", 'teo_dirt_map'],
      ['ROSA', 'Who is Vargas?', 'rosa_crouch'],
      ['TEO', "The man who owns everything up here that isn't nailed down. And most things that are.", 'teo_dirt_map'],
      ['GRANT', "...Never heard of him.", 'grant_looks_away'],
      ['ROSA~', 'He is lying. He says it the way people say they are fine.', 'rosa_watches_grant'],
    ],
    choice: {
      map: true,
      ask: 'Which way to the river?',
      options: [
        {
          t: 'The creek. Fast, but dangerous.',
          fx: (s) => (s.f.route = 'creek'),
          note: 'The fast way. Watch the water.',
          after: 'You followed the creek, where the caimans live.',
          to: 'c3_creek',
        },
        {
          t: 'The ridge. Slow, but safe.',
          fx: (s) => ((s.f.route = 'ridge'), (s.hours -= 4)),
          note: 'Four hours slower. You will see far.',
          after: 'You took the long way over the ridge, and saw who was coming.',
          to: 'c3_ridge',
        },
        {
          t: 'The logging road. Fastest.',
          fx: (s) => ((s.f.route = 'road'), (s.hours += 2), (s.danger += 2)),
          note: "Two hours saved. Vargas's men use this road.",
          after: "You took Vargas's road and saw what happened to people who complained.",
          to: 'c3_road',
        },
      ],
    },
  },

  // ---------- the creek ----------
  c3_creek: {
    amb: 'creek',
    shot: 'creek_wade',
    lines: [
      ['TEO', "Stay in the middle. Don't splash. Caimans like splashing.", 'creek_wade', 'wade'],
      ['GRANT', 'What else do caimans like?', 'grant_wade'],
      ['TEO', 'Americans.', 'teo_wade'],
      ['ROSA', "Teo. Don't move.", 'caiman_eyes', 'water_swirl'],
    ],
    action: {
      kind: 'mash',
      label: 'PULL HIM OUT',
      ms: 3200,
      stakes: ['Teo gets bitten', 'He is out'],
      need: 0.5,
      ok: 'c3_creek_ok',
      fail: 'c3_creek_fail',
      failFx: (s) => ((s.injury.teo += 1), (s.f.teoBite = true)),
      okNote: 'Teo is safe.',
      failNote: "The caiman got Teo's leg.",
      after: (s) => (s.f.teoBite ? 'A caiman bit Teo in the creek.' : 'You pulled Teo out of the jaws of a caiman.'),
    },
  },
  c3_creek_ok: {
    amb: 'creek',
    shot: 'rosa_hauls_teo',
    lines: [
      ['TEO', 'Okay. Okay. Americans and boys. I forgot about boys.', 'rosa_hauls_teo', 'splash'],
      ['ROSA', 'Breathe. You are fine. You are fine.', 'rosa_hauls_teo'],
    ],
    next: 'c3_camp',
  },
  c3_creek_fail: {
    amb: 'creek',
    shot: 'teo_bitten',
    lines: [
      ['TEO', 'It got my leg! It got my leg!', 'teo_bitten', 'splash'],
      ['ROSA', 'Pressure. Hold it tight. Somebody give me something to tie this!', 'rosa_tourniquet'],
      ['GRANT', 'Here. My tie. It was a terrible tie anyway.', 'grant_tie'],
    ],
    next: 'c3_camp',
  },
  c3_camp: {
    amb: 'creek',
    shot: 'fishing_camp',
    lines: [
      ['TEO', 'A fishing camp. Somebody left in a hurry.', 'fishing_camp'],
      ['GRANT', 'And they left us a boat. Lucky us.', 'canoe'],
      ['TEO', "That canoe is somebody's whole life, Grant.", 'teo_canoe'],
    ],
    choice: {
      ask: 'Take the canoe?',
      options: [
        {
          t: 'Take it. We need it more.',
          fx: (s) => ((s.f.canoe = true), (s.bond.teo -= 1)),
          note: 'A boat for the river. Teo is ashamed.',
          after: "You stole a fisherman's canoe.",
          to: 'c3_take',
        },
        {
          t: "Take it, and leave Grant's money.",
          if: (s) => s.f.cash,
          fx: (s) => ((s.f.canoe = true), (s.f.paidCanoe = true), (s.bond.teo += 1), (s.f.cash = false)),
          note: 'A boat for the river. You paid for it.',
          after: 'You paid for the fisherman\'s canoe with Grant\'s money.',
          to: 'c3_pay',
        },
        {
          t: 'Leave it.',
          fx: (s) => (s.bond.teo += 1),
          note: 'No boat. Teo respects that.',
          after: "You left the fisherman's canoe where it was.",
          to: 'c3_leave',
        },
      ],
    },
  },
  c3_take: {
    amb: 'creek',
    shot: 'push_canoe',
    lines: [
      ['ROSA', "We'll bring it back. Somehow.", 'push_canoe', 'scrape_wood'],
      ['TEO', 'People always say that.', 'teo_canoe'],
    ],
    next: 'c3_water',
  },
  c3_pay: {
    amb: 'creek',
    shot: 'cash_canoe',
    lines: [
      ['ROSA', "Grant. Your money. A thousand for the boat. Put it under the stone where they'll find it.", 'cash_canoe'],
      ['GRANT', "That's a very expensive canoe.", 'grant_wade'],
      ['TEO', "It's a fair price. For a whole life.", 'teo_canoe'],
    ],
    next: 'c3_water',
  },
  c3_leave: {
    amb: 'creek',
    shot: 'teo_canoe',
    lines: [
      ['ROSA', 'Leave it. We walk.', 'rosa_crouch'],
      ['TEO', 'Thank you, Rosa.', 'teo_canoe'],
    ],
    next: 'c3_water',
  },

  // ---------- the ridge ----------
  c3_ridge: {
    amb: 'jungle_high',
    shot: 'ridge_climb',
    lines: [
      ['GRANT', 'Safe. You said safe. You never said easy.', 'ridge_climb', 'panting'],
      ['TEO', 'Safe things are never easy.', 'teo_climb'],
      ['TEO', "Stop. Everybody stop. Don't run. Whatever you do, don't run.", 'jaguar', 'growl'],
    ],
    choice: {
      ask: 'A jaguar is blocking the trail.',
      options: [
        {
          t: 'Fire the flare at it.',
          if: (s) => s.items.flare,
          fx: (s) => ((s.items.flare = false), (s.danger += 1)),
          note: 'The jaguar is gone. So is your only flare.',
          after: 'You used your only flare on a jaguar, and the whole valley saw it.',
          to: 'c3_jag_flare',
        },
        {
          t: 'Stand tall. Make noise.',
          fx: (s) => (s.bond.teo += 1),
          note: 'Teo is impressed.',
          after: 'You stared down a jaguar on the ridge.',
          to: 'c3_jag_stand',
        },
        {
          t: 'Back away. Go around.',
          fx: (s) => (s.hours -= 2),
          note: 'Two hours lost going around.',
          after: 'You went around the jaguar and lost two hours.',
          to: 'c3_jag_back',
        },
      ],
    },
  },
  c3_jag_flare: {
    amb: 'jungle_high',
    shot: 'flare_jaguar',
    lines: [
      ['ROSA', 'Cover your eyes!', 'flare_jaguar', 'flare'],
      ['TEO', "It's gone. And everybody for ten kilometers just saw that.", 'flare_sky'],
    ],
    next: 'c3_view',
  },
  c3_jag_stand: {
    amb: 'jungle_high',
    shot: 'rosa_jaguar',
    lines: [
      ['ROSA', 'Hey! HEY! Go on! This is our trail today!', 'rosa_jaguar', 'shout'],
      ['TEO', 'Bigger. Make yourself bigger. Grant, wave your jacket!', 'grant_jacket'],
      ['GRANT', 'This jacket was very expensive!', 'grant_jacket'],
      ['TEO', "...It's leaving. It's leaving. Rosa, you're crazy.", 'jaguar_leaves'],
    ],
    next: 'c3_view',
  },
  c3_jag_back: {
    amb: 'jungle_high',
    shot: 'back_away',
    lines: [
      ['ROSA', 'Slowly. One step at a time. Nobody look it in the eye.', 'back_away'],
      ['GRANT', 'I was not planning to.', 'back_away'],
    ],
    next: 'c3_view',
  },
  c3_view: {
    amb: 'wind_high',
    shot: 'ridge_view',
    lines: [
      ['ROSA', 'There. Smoke. That is our plane.', 'ridge_view'],
      ['TEO', "And that brown scar in the valley... that's the mine.", 'ridge_view'],
      ['ROSA', 'Trucks. Heading for the wreck.', 'trucks_far', 'engines_far'],
      (s) =>
        s.f.samLeft && [
          ['ROSA', "Sam's down there. Alone.", 'rosa_ridge'],
          ['TEO', 'We have to go back for him. Rosa, please.', 'teo_pleads'],
        ],
    ],
    next: (s) => (s.f.samLeft ? 'c3_sam_back' : 'c3_water'),
  },
  c3_sam_back: {
    amb: 'wind_high',
    shot: 'teo_pleads',
    lines: [],
    choice: {
      ask: 'Go back for Sam before the trucks get there?',
      options: [
        {
          t: 'Go back. Now.',
          fx: (s) => ((s.f.samLeft = false), (s.f.samWith = true), (s.f.samRescued = true), (s.hours -= 5), (s.bond.teo += 2), (s.bond.sam += 2)),
          note: 'Five hours lost. Sam is with you again.',
          after: 'You ran back down the ridge for Sam, and beat the trucks by minutes.',
          to: 'c3_sam_saved',
        },
        {
          t: 'Keep going. We can\'t.',
          fx: (s) => ((s.f.samTaken = true), (s.bond.teo -= 2)),
          note: "Vargas's men will find Sam.",
          after: "You kept walking while Vargas's men reached Sam.",
          to: 'c3_sam_lost',
        },
      ],
    },
  },
  c3_sam_saved: {
    amb: 'jungle_day',
    shot: 'sam_rescue',
    lines: [
      ['SAM', 'You came back. You stupid, wonderful people.', 'sam_rescue'],
      ['ROSA', "Thank Teo. I'd have kept walking.", 'sam_rescue'],
      ['TEO', "No, you wouldn't.", 'teo_smile'],
    ],
    next: 'c3_water',
  },
  c3_sam_lost: {
    amb: 'wind_high',
    shot: 'teo_turns_away',
    lines: [
      ['TEO', "...I'll never forgive this. You know that.", 'teo_turns_away'],
      ['ROSA', 'I know.', 'rosa_ridge'],
    ],
    next: 'c3_water',
  },

  // ---------- the road ----------
  c3_road: {
    amb: 'jungle_day',
    shot: 'logging_road',
    lines: [
      ['GRANT', 'See? Straight to the river. Two hours, tops.', 'logging_road'],
      ['TEO', "That's Paulo's truck. From Itai. He went to the mine to complain about the river.", 'burned_truck'],
      ['TEO', '...Paulo never came home.', 'burned_truck'],
      ['ROSA', 'Engine. Get off the road. Now!', 'rosa_listen', 'truck_near'],
    ],
    action: {
      kind: 'still',
      label: "DON'T MOVE",
      ms: 4200,
      stakes: ['They see you', 'They drive past'],
      need: 0.6,
      ok: 'c3_road_ok',
      fail: 'c3_road_fail',
      failFx: (s) => ((s.danger += 1), (s.injury.grant += 1)),
      okNote: 'They drove right past you.',
      failNote: 'They saw you. Grant was hit.',
      after: (s) => (s.injury.grant ? "Vargas's men spotted you on the road, and Grant took a bullet." : "You lay still in the ferns while Vargas's men drove past."),
    },
  },
  c3_road_ok: {
    amb: 'jungle_day',
    shot: 'truck_passes',
    lines: [
      ['ROSA', '...They are gone. Nobody breathe yet.', 'hide_ferns', 'truck_away'],
      ['GRANT', 'That was Brito. Vargas only sends Brito when he wants someone dead.', 'grant_ferns'],
    ],
    next: 'c3_water',
  },
  c3_road_fail: {
    amb: 'jungle_day',
    shot: 'gunfire_road',
    lines: [
      ['BRITO', 'There! In the ferns!', 'brito_points', 'shots'],
      ['GRANT', "Agh! I'm hit. I'm hit!", 'grant_hit'],
      ['ROSA', 'Run! Into the trees! Go, go!', 'run_trees'],
    ],
    next: 'c3_water',
  },

  // ---------- the last clean water ----------
  c3_water: {
    amb: 'jungle_day',
    shot: 'orange_stream',
    lines: [
      ['TEO', 'Stop. Nobody drink this. Look at the color.', 'orange_stream', 'stream'],
      ['ROSA', 'It is orange. Like the river from the air.', 'orange_stream'],
      (s) =>
        s.f.samWith
          ? ['SAM', 'Mercury. A little will not kill you today. A little every day is what is killing Itai.', 'sam_stream']
          : ['TEO', 'This is what Itai drinks. Every day. This is the fever.', 'teo_stream'],
      ['ROSA', 'How much clean water do we have left?', 'rosa_bottle'],
      ['TEO', 'One bottle. Half a bottle.', 'half_bottle'],
      (s) => (s.injury.teo > 0 ? ['TEO', 'I am fine. Really. I am not thirsty.', 'teo_pale'] : ['GRANT', 'I have not had water since the plane. Please.', 'grant_thirsty']),
    ],
    choice: {
      ask: 'Who gets the last of the clean water?',
      options: [
        {
          t: 'Sam. He needs it most.',
          if: (s) => s.f.samWith,
          fx: (s) => ((s.bond.sam += 1), (s.injury.sam = Math.max(0, s.injury.sam - 1))),
          note: "Sam's fever eases.",
          after: 'You gave Sam the last of the clean water.',
          to: 'c3_water_sam',
        },
        {
          t: 'Teo.',
          fx: (s) => ((s.bond.teo += 1), (s.injury.teo = Math.max(0, s.injury.teo - 1))),
          note: (s) => (s.f.teoArm || s.f.teoBite ? 'Teo is stronger for it.' : 'Teo will remember that.'),
          after: 'You gave Teo the last of the clean water.',
          to: 'c3_water_teo',
        },
        {
          t: 'Grant.',
          fx: (s) => ((s.bond.grant += 1), (s.injury.grant = Math.max(0, s.injury.grant - 1))),
          note: 'Grant did not expect that.',
          after: 'You gave Grant the last of the clean water.',
          to: 'c3_water_grant',
        },
        {
          t: 'Keep it. Ration it for later.',
          fx: (s) => (s.f.rationed = true),
          note: 'Nobody is happy. Everybody is alive.',
          after: 'You rationed the last clean water and trusted nobody with it.',
          to: 'c3_water_keep',
        },
      ],
    },
  },
  c3_water_sam: {
    amb: 'jungle_day',
    shot: 'water_sam',
    lines: [
      ['SAM', 'You are a terrible pilot and a very good person, Rosa.', 'water_sam'],
      ['ROSA', 'Drink it before I change my mind.', 'water_sam'],
    ],
    next: 'c3_confess',
  },
  c3_water_teo: {
    amb: 'jungle_day',
    shot: 'water_teo',
    lines: [
      ['TEO', 'I said I was not thirsty.', 'water_teo'],
      ['ROSA', 'And I said drink it. I am the captain.', 'water_teo'],
      ['TEO', 'Of a plane in a tree.', 'water_teo'],
    ],
    next: 'c3_confess',
  },
  c3_water_grant: {
    amb: 'jungle_day',
    shot: 'water_grant',
    lines: [
      ['GRANT', 'Thank you. Nobody has given me anything for free in a very long time.', 'water_grant'],
      ['TEO', 'Nobody has given me anything either.', 'teo_scowl'],
    ],
    next: 'c3_confess',
  },
  c3_water_keep: {
    amb: 'jungle_day',
    shot: 'rosa_bottle',
    lines: [
      ['ROSA', 'Nobody drinks until tonight. That is an order.', 'rosa_bottle'],
      ['GRANT', 'Of course. The captain keeps the water. And the book. And everything else.', 'grant_thirsty'],
    ],
    next: 'c3_confess',
  },

  // ---------- the truth ----------
  c3_confess: {
    amb: 'stream',
    shot: 'rest_stream',
    lines: [
      (s) =>
        s.f.sawLedger
          ? ['ROSA', 'That book in your case, Grant. Names. Numbers. Start talking.', 'rosa_confront']
          : ['ROSA', 'The men on the road. The truck at the airstrip. They are looking for you, Grant. Start talking.', 'rosa_confront'],
      ['GRANT', 'I keep the books for Vargas. Kept. For six years.', 'grant_confess'],
      ['GRANT', 'Every bribe. Every judge. Every police captain on his payroll. All of it, in that ledger.', 'ledger_closeup'],
      ['GRANT', "And his camps. He buys people, Rosa. Promises them work, then they can't leave.", 'grant_confess'],
      ['ROSA', 'And the money?', 'rosa_confront'],
      ['GRANT', "...Is his. I took it. I'm not a saint. I just wanted out.", 'grant_confess'],
      ['TEO', 'The orange river. The fever. Is that him too?', 'teo_stands'],
      ['GRANT', 'The mercury. Yes. Your village drinks it every day.', 'grant_confess'],
      ['TEO', 'My mother is sick because of him. And you counted his money.', 'teo_fists'],
      ['GRANT', 'I know. I know what I am.', 'grant_confess'],
      ['ROSA', 'Why now? Six years, and today you run?', 'rosa_confront'],
      ['GRANT', 'Last week he made me watch. A man asked for his wages. Brito took him down to the river.', 'grant_haunted'],
      ['GRANT', 'He came back without him. Vargas finished his coffee and asked me for the week\'s numbers.', 'grant_haunted'],
      ['GRANT', 'I gave him the numbers. That night I packed the case.', 'grant_confess'],
      ['GRANT', "If that ledger reaches the right people, Vargas goes to prison. If it reaches him, we're all dead.", 'grant_confess'],
    ],
    choice: {
      ask: 'What do you do about Grant?',
      options: [
        {
          t: 'He stays with us. We protect him.',
          fx: (s) => ((s.bond.grant += 2), (s.bond.teo -= 1), (s.danger += 1), (s.f.ledger = 'grant')),
          note: 'Grant trusts you. Teo does not like it.',
          after: 'You chose to protect Grant, even after his confession.',
          to: 'c3_protect',
        },
        {
          t: 'I carry the ledger from now on.',
          fx: (s) => ((s.bond.grant -= 1), (s.f.ledger = 'rosa')),
          note: 'You hold the ledger. Grant feels cornered.',
          after: 'You took the ledger from Grant and carried it yourself.',
          to: 'c3_hold',
        },
        {
          t: 'Tie his hands. Vargas can have him.',
          fx: (s) => ((s.bond.grant -= 3), (s.bond.teo += 1), (s.bond.sam -= 1), (s.f.bound = true), (s.f.ledger = 'rosa')),
          note: 'Grant is your prisoner now.',
          after: 'You tied Grant up like a prisoner.',
          to: 'c3_bind',
        },
      ],
    },
  },
  c3_protect: {
    amb: 'stream',
    shot: 'rosa_grant_hand',
    lines: [
      ['ROSA', 'You stay with us. You carry your own book. And you never lie to me again.', 'rosa_grant_hand'],
      ['GRANT', 'Never. I swear it. Thank you, Rosa.', 'grant_relief_forest'],
      ['TEO', "You're going to get us killed for him.", 'teo_fists'],
    ],
    next: 'c4_open',
  },
  c3_hold: {
    amb: 'stream',
    shot: 'rosa_takes_ledger',
    lines: [
      ['ROSA', 'Give me the book.', 'rosa_takes_ledger'],
      ['GRANT', "That book is the only thing keeping me alive.", 'grant_confess'],
      ['ROSA', 'Then you had better stay close to me.', 'rosa_takes_ledger'],
    ],
    next: 'c4_open',
  },
  c3_bind: {
    amb: 'stream',
    shot: 'grant_bound',
    lines: [
      ['ROSA', 'Hands. Now.', 'grant_bound', 'rope'],
      ['GRANT', "Rosa, please. You don't know what he does to people.", 'grant_bound'],
      ['ROSA', 'Then you should have thought of that before you got on my plane.', 'rosa_confront'],
      (s) => s.f.samWith && ['SAM', 'This is not who you are, Rosa.', 'sam_disapproves'],
    ],
    next: 'c4_open',
  },
};
