'use strict';
// Chapter 3: The Green. Three ways to the river, the last clean water, and what Grant really does for a living.

module.exports = {
  c3_open: {
    amb: 'jungle_day',
    shot: 'morning',
    lines: [
      (s) => s.f.samLeft && ['TEO', 'He gets up at five. Every day. He gets up at five, and he complains about it.', 'teo_morning', '', 'sad'],
      ['TEO', "Grant. Don't put your foot down. | That line on the ground is ants. Bullet ants.", 'teo_points_down', '', 'stern'],
      ['GRANT', "Why bullet?", 'grant_foot', '', 'worry'],
      ['TEO', "My cousin says he'd rather be shot. | He's had both.", 'teo_morning', '', 'sly'],
      ['ROSA', 'Show me where we are.', 'rosa_morning', '', 'stern'],
      ['TEO', "Here. The river's east of us, and it runs all the way down to Itai. There are three ways to get there.", 'map', 'paper', 'calm'],
      ['TEO', "There's a creek. It's quick. It's also full of caimans.", 'map', '', 'calm'],
      ['TEO', "There's the ridge. That's half a day, and nothing up there wants to eat you. | Almost nothing.", 'map', '', 'calm'],
      ['GRANT', "There's an old logging road. It goes straight to the river.", 'grant_map_forest', '', 'calm'],
      ['TEO', "That's Vargas's road. His mine, his trucks, his men.", 'teo_morning', '', 'stern'],
      ['ROSA', 'How do you know about a road, Grant?', 'rosa_morning', '', 'stern'],
      ['GRANT', "It was on the map.", 'grant_map_forest', '', 'worry'],
      ['ROSA~', "There's no road on this map.", 'map', '', 'worry'],
    ],
    choice: {
      ask: 'Three ways to the river. Which one?',
      options: [
        {
          t: 'The creek. Quick, and full of caimans.',
          fx: (s) => (s.f.route = 'creek'),
          note: 'The quick way. Watch the water.',
          after: 'You took the creek, where the caimans live.',
          to: 'c3_creek',
        },
        {
          t: 'The ridge. Slow, with a long view.',
          fx: (s) => ((s.f.route = 'ridge'), (s.hours -= 4)),
          note: 'Four hours slower. You will see who is coming.',
          after: 'You took the long way over the ridge, and saw who was coming.',
          to: 'c3_ridge',
        },
        {
          t: 'The logging road. Straight, and not yours.',
          fx: (s) => ((s.f.route = 'road'), (s.hours += 2), (s.danger += 2)),
          note: "Two hours saved. Other people use this road.",
          after: "You took Vargas's road, and saw what happens to people who complain.",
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
      ['TEO', "Stay in the middle, and slide your feet. Don't lift them.", 'creek_wade', 'wade', 'stern'],
      ['GRANT', 'What happens if I lift them?', 'grant_wade', '', 'worry'],
      ['TEO', 'You splash. They like a splash.', 'teo_wade', '', 'calm'],
      ['GRANT', "I'd like to hear more about the ridge.", 'grant_wade', '', 'afraid'],
      ['ROSA', "Teo. Stop walking. | That log has eyes.", 'caiman_eyes', 'swirl', 'afraid'],
    ],
    action: {
      kind: 'pull',
      label: 'Pull him out!',
      shot: 'creek_pull',
      ms: 5500,
      need: 0.5,
      ok: 'c3_creek_ok',
      fail: 'c3_creek_fail',
      failFx: (s) => ((s.injury.teo += 1), (s.f.teoBite = true)),
      okNote: 'You were quicker than it was.',
      failNote: "It got hold of Teo's leg.",
      after: (s) => (s.f.teoBite ? 'A caiman bit Teo in the creek, and he walked the rest of the way on it.' : 'You pulled Teo out of the mouth of a caiman.'),
    },
  },
  c3_creek_ok: {
    amb: 'creek',
    shot: 'creek_bank',
    lines: [
      ['TEO', "It's got my boot. | It can have my boot.", 'creek_bank', 'splash', 'shock'],
      ['ROSA', 'Count your toes.', 'rosa_teo_creek', '', 'worry'],
      ['TEO', "Nine. No. | Ten. It's ten.", 'rosa_teo_creek', '', 'tired'],
    ],
    next: 'c3_camp',
  },
  c3_creek_fail: {
    amb: 'creek',
    shot: 'creek_bank',
    lines: [
      ['TEO', "My leg! It's got my leg!", 'creek_bank', 'splash', 'afraid'],
      ['ROSA', "It let go. It's gone. Look at me, not at the leg. I need something to tie this with.", 'rosa_teo_creek', '', 'stern'],
      ['GRANT', "Here, my belt. It's crocodile. | I'm so sorry.", 'grant_creek', '', 'worry'],
    ],
    next: 'c3_camp',
  },
  c3_camp: {
    amb: 'creek',
    shot: 'fishing_camp',
    lines: [
      ['TEO', "Somebody fishes here. This coffee's still warm.", 'fishing_camp', '', 'calm'],
      ['GRANT', "And there's a boat. Finally. Some luck.", 'grant_canoe', '', 'warm'],
      ['TEO', "That isn't luck. That's a man's boat.", 'teo_canoe', '', 'stern'],
    ],
    choice: {
      ask: "There's a fisherman's canoe, and no fisherman.",
      options: [
        {
          t: 'Take it. We need it more than he does.',
          fx: (s) => ((s.f.canoe = true), (s.bond.teo -= 1)),
          note: "You have a boat. Teo won't look at you.",
          after: "You took a fisherman's canoe, and left him nothing.",
          to: 'c3_take',
        },
        {
          t: "Take it, and leave him Grant's money.",
          if: (s) => s.f.cash,
          fx: (s) => ((s.f.canoe = true), (s.f.paidCanoe = true), (s.f.cash = false), (s.bond.teo += 1)),
          note: 'You have a boat. The bank will have to wait.',
          after: "You took a fisherman's canoe, and left him five thousand dollars under a stone.",
          to: 'c3_pay',
        },
        {
          t: 'Leave it where it is.',
          fx: (s) => (s.bond.teo += 1),
          note: 'No boat. Teo walks a little closer to you.',
          after: 'You left the fisherman his canoe, and walked.',
          to: 'c3_leave',
        },
      ],
    },
  },
  c3_take: {
    amb: 'creek',
    shot: 'push_canoe',
    lines: [
      ['ROSA', "We'll bring it back.", 'push_canoe', 'scrape', 'stern'],
      ['TEO', "He'll come down here tonight with his net. | And he'll just stand there.", 'teo_canoe', '', 'sad'],
    ],
    next: 'c3_water',
  },
  c3_pay: {
    amb: 'creek',
    shot: 'fishing_camp',
    lines: [
      ['ROSA', "All of it. Under the stone, so the rain doesn't get it.", 'cash_stone', 'paper', 'stern'],
      ['GRANT', "That's five thousand dollars. For a canoe.", 'grant_canoe', '', 'shock'],
      ['TEO', "It's not for the canoe. It's for coming back and finding it gone.", 'teo_canoe', '', 'calm'],
    ],
    next: 'c3_water',
  },
  c3_leave: {
    amb: 'creek',
    shot: 'fishing_camp',
    lines: [
      ['ROSA', 'Leave it. We walk.', 'rosa_canoe', '', 'tired'],
      ['TEO', 'Thank you.', 'teo_canoe', '', 'warm'],
      ['GRANT', 'Could somebody explain that to my feet?', 'grant_canoe', '', 'tired'],
    ],
    next: 'c3_water',
  },

  // ---------- the ridge ----------
  c3_ridge: {
    amb: 'wind_high',
    shot: 'ridge_climb',
    lines: [
      ['GRANT', 'You said the ridge was safe.', 'grant_ridge', '', 'tired'],
      ['TEO', "It is safe. I never said it was flat.", 'teo_ridge', '', 'sly'],
      ['TEO', "Stop. Nobody run. | She's right there. On the path.", 'jaguar', 'growl', 'afraid'],
    ],
    choice: {
      ask: 'There is a jaguar on the path.',
      options: [
        {
          t: 'Fire the flare at it.',
          no: (s) => (s.items.flare ? '' : 'You left the flare gun in the plane.'),
          fx: (s) => ((s.items.flare = false), (s.danger += 1)),
          note: 'She runs. That was your only flare.',
          after: 'You fired your only flare at a jaguar, and the whole valley saw it.',
          to: 'c3_jag_flare',
        },
        {
          t: 'Stand tall, and make noise.',
          fx: (s) => (s.bond.teo += 1),
          note: 'Teo has never seen anybody do that.',
          after: 'You shouted at a jaguar until it got bored.',
          to: 'c3_jag_stand',
        },
        {
          t: 'Back away, and go around.',
          fx: (s) => (s.hours -= 2),
          note: 'She lets you go. It takes two hours.',
          after: 'You went the long way around a jaguar.',
          to: 'c3_jag_back',
        },
      ],
    },
  },
  c3_jag_flare: {
    amb: 'wind_high',
    shot: 'flare_jaguar',
    lines: [
      ['ROSA', 'Cover your eyes!', 'flare_jaguar', 'flare', 'stern'],
      ['TEO', "She's gone. | And everybody for ten kilometers knows where we are.", 'teo_ridge_sky', '', 'worry'],
    ],
    next: 'c3_view',
  },
  c3_jag_stand: {
    amb: 'wind_high',
    shot: 'jaguar',
    lines: [
      ['ROSA', 'Hey! Go on! Go home!', 'rosa_jaguar', '', 'angry'],
      ['TEO', 'Bigger! Grant, hold your jacket open. Be a big man!', 'jaguar', '', 'afraid'],
      ['GRANT', "I'm not a big man! I'm an accountant!", 'grant_big', '', 'afraid'],
      ['TEO', "She's leaving. Look at her. | I think she's bored of us.", 'ridge_climb', '', 'shock'],
      ['ROSA', 'You told me you were a geologist.', 'rosa_ridge', '', 'stern'],
      ['GRANT', '...I did say that.', 'grant_ridge', '', 'worry'],
    ],
    fx: (s) => (s.f.slip = true),
    next: 'c3_view',
  },
  c3_jag_back: {
    amb: 'wind_high',
    shot: 'jaguar',
    lines: [
      ['ROSA', "Backwards. Slowly. Don't look her in the eye.", 'rosa_jaguar', '', 'calm'],
      ['GRANT', "I'm looking at the sky. Is that all right?", 'grant_ridge', '', 'afraid'],
      ['TEO', "Then watch your feet. | That's the edge.", 'teo_ridge', '', 'worry'],
    ],
    next: 'c3_view',
  },
  c3_view: {
    amb: 'wind_high',
    shot: 'ridge_view',
    lines: [
      ['ROSA', "You see that smoke? That's the Gull.", 'ridge_view', '', 'sad'],
      ['TEO', "And that hole over there is the mine. | It was a hill when I was little.", 'teo_ridge_sky', '', 'sad'],
      ['ROSA', "Trucks. Three of them. They're going to the wreck.", 'ridge_trucks', 'engines_far', 'worry'],
      (s) => s.f.samLeft && ['ROSA', "Sam's at the wreck.", 'rosa_ridge', '', 'shock'],
      (s) => s.f.samLeft && ['TEO', 'We can still get to him first. Rosa. | Please.', 'teo_ridge', '', 'worry'],
    ],
    next: (s) => (s.f.samLeft ? 'c3_sam_back' : 'c3_water'),
  },
  c3_sam_back: {
    amb: 'wind_high',
    shot: 'ridge_trucks',
    lines: [],
    choice: {
      ask: 'The trucks are heading for Sam. Do you go back?',
      options: [
        {
          t: 'Go back for him. Now.',
          fx: (s) => {
            Object.assign(s.f, { samLeft: false, samWith: true, samRescued: true });
            if (s.f.samKit) (s.items.medkit = true), (s.f.samKit = false);
            if (s.f.samRadio) (s.items.radio = true), (s.f.samRadio = false);
            s.hours -= 5;
            s.bond.teo += 2;
            s.bond.sam += 2;
          },
          note: 'Five hours gone. You are four again.',
          after: 'You ran back down the ridge for Sam, and beat the trucks by minutes.',
          to: 'c3_sam_saved',
        },
        {
          t: "Keep going. You can't carry him and win.",
          fx: (s) => ((s.f.samTaken = true), (s.bond.teo -= 2)),
          note: 'The trucks get there first.',
          after: "You stood on the ridge and watched Vargas's men reach Sam.",
          to: 'c3_sam_lost',
        },
      ],
    },
  },
  c3_sam_saved: {
    amb: 'jungle_day',
    shot: 'sam_rescue',
    lines: [
      ['SAM', "You're going the wrong way. The river is behind you.", 'sam_rescue', '', 'shock'],
      ['ROSA', 'Get up. There are three trucks coming.', 'sam_rescue', '', 'stern'],
      ['SAM', "I had it all planned. I was going to be very brave. | Thank you.", 'sam_rescue_close', '', 'warm'],
      ['TEO', "Don't thank us. My mother would've killed me.", 'teo_rescue', '', 'warm'],
    ],
    next: 'c3_water',
  },
  c3_sam_lost: {
    amb: 'wind_high',
    shot: 'ridge_trucks',
    lines: [
      ['TEO', "They're at the tree. | They've found him.", 'ridge_trucks', '', 'sad'],
      ['TEO', "I'm not going to forgive this. I want you to know that now.", 'teo_ridge', '', 'angry'],
      ['ROSA', 'I know.', 'rosa_ridge', '', 'sad'],
    ],
    next: 'c3_water',
  },

  // ---------- the road ----------
  c3_road: {
    amb: 'jungle_day',
    shot: 'logging_road',
    lines: [
      ['GRANT', "Two hours, maybe less. It's flat the whole way.", 'logging_road', '', 'warm'],
      ['TEO', "That's Paulo's truck.", 'burned_truck', '', 'shock'],
      ['TEO', 'He drove up here in May, to ask them to stop killing the fish. | We kept his dinner warm for a week.', 'teo_road', '', 'sad'],
      ['ROSA', "I can hear an engine. Off the road. Get down!", 'rosa_road', 'truck', 'afraid'],
    ],
    action: {
      kind: 'still',
      label: "Don't move",
      shot: 'hide_ferns',
      ms: 6000,
      need: 0.6,
      ok: 'c3_road_ok',
      fail: 'c3_road_fail',
      failFx: (s) => ((s.danger += 1), (s.injury.grant += 1)),
      okNote: 'They drive straight past you.',
      failNote: 'A fern moves. They see it.',
      after: (s) => (s.f.roadShot ? "Vargas's men saw you in the ferns, and Grant was shot." : "You lay in the ferns while Vargas's men drove past."),
    },
  },
  c3_road_ok: {
    amb: 'jungle_day',
    shot: 'hide_ferns',
    lines: [
      ['ROSA', 'Stay down. Count to twenty.', 'hide_ferns', '', 'worry'],
      ['GRANT', "That was Brito. He only sends Brito when he's finished talking.", 'grant_ferns', '', 'afraid'],
      ['TEO', 'You know his name.', 'teo_ferns', '', 'stern'],
    ],
    next: 'c3_water',
  },
  c3_road_fail: {
    amb: 'jungle_day',
    shot: 'brito_road',
    fx: (s) => (s.f.roadShot = true),
    lines: [
      ['BRITO', 'There. In the ferns!', 'brito_road', 'shots', 'angry'],
      ['GRANT', "I'm hit. I'm... | oh, that's a lot of blood.", 'grant_ferns', '', 'shock'],
      ['ROSA', 'Into the trees! Go!', 'hide_ferns', 'shots', 'afraid'],
    ],
    next: 'c3_water',
  },

  // ---------- the last clean water ----------
  c3_water: {
    amb: 'stream',
    shot: 'orange_stream',
    lines: [
      ['TEO', "Don't drink that. Look at the color.", 'orange_stream', '', 'stern'],
      (s) =>
        s.f.overMine
          ? ['ROSA', "It's the same orange. We saw it from the air.", 'rosa_stream', '', 'angry']
          : ['ROSA', "I've flown over this for nine years. I thought it was mud.", 'rosa_stream', '', 'shock'],
      (s) =>
        s.f.samWith
          ? ['SAM', "It's mercury, from the mine. One cup won't kill you. | Itai has had ten years of cups.", 'sam_stream', '', 'angry']
          : ['TEO', 'It goes to Itai. | My mother cooks with this.', 'teo_stream', '', 'sad'],
      (s) => s.f.samWith && ['SAM', "So the fever comes, and it finds everybody already weak.", 'sam_stream', '', 'sad'],
      ['ROSA', 'How much clean water do we have?', 'rosa_stream', '', 'worry'],
      ['TEO', 'Half a bottle.', 'half_bottle', '', 'worry'],
      (s) =>
        s.injury.teo > 0
          ? ['TEO', "I'm fine. I'm not even thirsty.", 'half_bottle', '', 'tired']
          : ['GRANT', "I haven't had any since the plane. I'm not asking. I'm just saying it out loud.", 'half_bottle', '', 'worry'],
    ],
    choice: {
      ask: 'Half a bottle of clean water. Who drinks it?',
      options: [
        {
          t: 'Sam. He has a fever.',
          if: (s) => s.f.samWith,
          fx: (s) => ((s.bond.sam += 1), (s.injury.sam = Math.max(0, s.injury.sam - 1))),
          note: "Sam's hands stop shaking.",
          after: 'You gave Sam the last clean water.',
          to: 'c3_water_sam',
        },
        {
          t: 'Teo.',
          fx: (s) => ((s.bond.teo += 1), (s.injury.teo = Math.max(0, s.injury.teo - 1))),
          note: (s) => (s.f.teoArm || s.f.teoBite ? 'He is standing straighter.' : 'He pretends it was nothing.'),
          after: 'You gave Teo the last clean water.',
          to: 'c3_water_teo',
        },
        {
          t: 'Grant.',
          fx: (s) => ((s.bond.grant += 1), (s.injury.grant = Math.max(0, s.injury.grant - 1))),
          note: 'He did not expect that.',
          after: 'You gave Grant the last clean water, and he never understood why.',
          to: 'c3_water_grant',
        },
        {
          t: 'Nobody. Keep it for later.',
          fx: (s) => (s.f.rationed = true),
          note: 'Everybody looks at the bottle. Nobody says anything.',
          after: 'You kept the last clean water back, and let everybody be thirsty.',
          to: 'c3_water_keep',
        },
      ],
    },
  },
  c3_water_sam: {
    amb: 'stream',
    shot: 'orange_stream',
    lines: [
      ['SAM', "You should give this to somebody who's walking.", 'sam_stream', '', 'tired'],
      ['ROSA', "Drink it, or I'll hold your nose.", 'rosa_stream', '', 'warm'],
    ],
    next: 'c3_confess',
  },
  c3_water_teo: {
    amb: 'stream',
    shot: 'orange_stream',
    lines: [
      ['TEO', 'Give it to somebody old.', 'teo_stream', '', 'sly'],
      ['GRANT', "I'm forty-four.", 'grant_stream', '', 'shock'],
      ['ROSA', 'Drink it, Teo.', 'rosa_stream', '', 'warm'],
    ],
    next: 'c3_confess',
  },
  c3_water_grant: {
    amb: 'stream',
    shot: 'orange_stream',
    lines: [
      ['GRANT', 'Me? | Are you sure?', 'grant_stream', '', 'shock'],
      ['TEO', "She's sure. Drink it before I say something.", 'teo_stream', '', 'angry'],
    ],
    next: 'c3_confess',
  },
  c3_water_keep: {
    amb: 'stream',
    shot: 'orange_stream',
    lines: [
      ['ROSA', "Nobody drinks until it's dark.", 'rosa_stream', '', 'stern'],
      ['GRANT', "So we're all thirsty together. That's fair. | I hate it, but it's fair.", 'grant_stream', '', 'tired'],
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
          ? ['ROSA', "That book, Grant. We're sitting down now, and you're going to tell me about it.", 'rest_stream', '', 'stern']
          : ['ROSA', "Somebody wants you badly enough to search a whole forest. Sit down, and start talking.", 'rest_stream', '', 'stern'],
      ['GRANT', "I'm not a geologist.", 'grant_confess', '', 'sad'],
      ['TEO', 'No. Really?', 'teo_confess', '', 'sly'],
      ['GRANT', "I keep the books for Aurelio Vargas. I've done it for six years.", 'grant_confess', '', 'sad'],
      ['GRANT', "Who he pays, and how much. Judges. The harbor. The police. It's all in there.", 'ledger_closeup', '', 'worry'],
      ['GRANT', "He tells people there's work. Then he charges them for the bed, and the food, and the boots. They never finish paying.", 'grant_confess', '', 'sad'],
      ['ROSA', 'And the money in the case?', 'rosa_confront', '', 'stern'],
      ['GRANT', "It's his. I took it. | I'm not going to tell you I'm a good man.", 'grant_confess', '', 'sad'],
      ['TEO', 'The river. Was that in your book too?', 'teo_confess', '', 'angry'],
      ['GRANT', "Sixty liters of mercury a month. | I wrote it down as cleaning supplies.", 'grant_confess', '', 'sad'],
      ['TEO', 'My mother washes her face in your cleaning supplies.', 'teo_confess', '', 'angry'],
      ['ROSA', 'Six years. Why run now?', 'rosa_confront', '', 'stern'],
      ['GRANT', 'Last week a man asked for his wages. Brito walked him down to the water. | And Brito walked back.', 'two_walk', '', 'afraid'],
      ['GRANT', "Vargas finished his coffee, and he asked me for the monthly total. | So I gave it to him.", 'grant_confess', '', 'sad'],
      ['GRANT', "If that book gets to the right people, he's finished. If he gets it back, we are.", 'grant_confess', '', 'worry'],
    ],
    choice: {
      ask: 'What do you do about Grant?',
      options: [
        {
          t: 'He stays with us, and we protect him.',
          fx: (s) => ((s.bond.grant += 2), (s.bond.teo -= 1), (s.danger += 1), (s.f.ledger = 'grant')),
          note: 'Grant keeps the book. Teo keeps his distance.',
          after: 'You heard what Grant had done, and protected him anyway.',
          to: 'c3_protect',
        },
        {
          t: 'I carry the ledger from now on.',
          fx: (s) => ((s.bond.grant -= 1), (s.f.ledger = 'rosa')),
          note: 'You have the book. Grant has nothing to bargain with.',
          after: 'You took the ledger from Grant, and carried it yourself.',
          to: 'c3_hold',
        },
        {
          t: 'Tie his hands. Vargas can have him.',
          fx: (s) => ((s.bond.grant -= 3), (s.bond.teo += 1), (s.bond.sam -= 1), (s.f.bound = true), (s.f.ledger = 'rosa')),
          note: 'Grant is your prisoner now.',
          after: 'You tied Grant up, and walked him through the forest on a rope.',
          to: 'c3_bind',
        },
      ],
    },
  },
  c3_protect: {
    amb: 'stream',
    shot: 'rest_stream',
    lines: [
      ['ROSA', "You walk with us, and you carry your own book. The next lie is the last one.", 'rosa_confront', '', 'stern'],
      ['GRANT', "That's more than fair.", 'grant_confess', '', 'warm'],
      ['TEO', "You're going to get us killed for a man who counts things.", 'teo_confess', '', 'angry'],
    ],
    next: 'c4_open',
  },
  c3_hold: {
    amb: 'stream',
    shot: 'rest_stream',
    lines: [
      ['ROSA', 'Give me the book.', 'rosa_confront', '', 'stern'],
      ['GRANT', "That book is the only reason anybody would keep me alive.", 'grant_confess', '', 'afraid'],
      ['ROSA', 'Then stay close to me.', 'rosa_confront', '', 'calm'],
    ],
    next: 'c4_open',
  },
  c3_bind: {
    amb: 'stream',
    shot: 'grant_bound',
    lines: [
      ['ROSA', 'Hands.', 'grant_bound', 'rope', 'stern'],
      ['GRANT', "Rosa. You don't know what he does to people.", 'grant_bound_close', '', 'afraid'],
      ['ROSA', 'You do. You wrote it down.', 'rosa_confront', '', 'angry'],
      (s) => s.f.samWith && ['SAM', 'Is this who we are now?', 'sam_confess', '', 'sad'],
    ],
    next: 'c4_open',
  },
};
