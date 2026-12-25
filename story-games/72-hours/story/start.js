'use strict';
// The opening in Puerto Lume: the one part that every game shares. Its last vote is the first fork.
// Line: [speaker, text, shot, sfx, mood]. A "|" is a beat of silence in the voice; it never shows on screen. "LUZ@" is heard over the radio, "ROSA~" is Rosa thinking.

module.exports = { root: {
  c1_open: {
    card: { title: 'Puerto Lume', when: 'Day 1, 6:40 in the morning', where: 'A small airstrip in the jungle', goal: 'Fly the vaccine to Itai', cost: 0 },
    here: 'ROSA TEO',
    amb: 'airstrip',
    shot: 'strip_dawn',
    lines: [
      ['ROSA', "Three strips of tape on the fuel line. That's one more than last week.", 'rosa_engine', 'wrench', 'calm'],
      ['TEO', 'The manual says you replace the line.', 'teo_cart', '', 'sly'],
      ['ROSA', 'The manual was written by people with money.', 'rosa_engine', '', 'sly'],
      ['TEO', 'Where do you want the vaccine?', 'teo_cart', '', 'calm'],
      ['ROSA', 'Behind my seat. Two straps.', 'cooler_strap', '', 'stern'],
      ['TEO', "It's done. Two straps. I pulled on them and everything.", 'cooler_strap', '', 'warm'],
      ['ROSA', 'Last week it was one.', 'rosa_teo_grin', '', 'sly'],
      ['TEO', 'Last week it was mangoes.', 'cooler_strap', '', 'sly'],
    ],
    choice: {
      ask: 'Teo strapped down the vaccine box. Check his work?',
      options: [
        {
          t: 'Check the straps yourself.',
          fx: (s) => (s.f.doubleStrap = true),
          note: 'The box is tight. Teo is a little hurt.',
          after: (s) =>
            s.f.hardCrash ? 'You checked the straps yourself, and they held when the Gull hit the trees.' : 'You checked the straps yourself, and Teo noticed you did not trust him.',
          to: 'c1_strap_check',
        },
        {
          t: 'Trust Teo.',
          fx: (s) => (s.f.trustStrap = true),
          note: 'Teo stands a little taller.',
          after: (s) => (s.f.hardCrash ? 'You trusted Teo with the straps, and they snapped in the crash.' : 'You trusted Teo with the straps, and he never forgot it.'),
          to: 'c1_strap_trust',
        },
      ],
    },
  },
  c1_strap_check: {
    amb: 'airstrip',
    shot: 'cooler_strap',
    lines: [
      ['ROSA', 'Move over. I want to feel it myself.', 'cooler_strap', 'wrench', 'stern'],
      ['TEO', 'You watched me do it.', 'teo_low', '', 'sad'],
      ['ROSA', 'I watched you do it fast.', 'cooler_strap', '', 'stern'],
    ],
    next: 'c1_letter',
  },
  c1_strap_trust: {
    amb: 'airstrip',
    shot: 'rosa_teo_grin',
    lines: [
      ['ROSA', 'Okay. Two straps.', 'rosa_teo_grin', '', 'warm'],
      ['TEO', "That's it? You're not going to pull on it?", 'teo_cart', '', 'shock'],
      ['ROSA', 'Do you want me to?', 'rosa_teo_grin', '', 'sly'],
    ],
    next: 'c1_letter',
  },
  c1_letter: {
    amb: 'airstrip',
    shot: 'bank_letter',
    lines: [
      ['TEO', 'This was on your seat. It says final notice.', 'bank_letter', 'paper', 'worry'],
      ['TEO', 'Rosa, it says the first of the month. | It says they take the plane.', 'bank_letter', '', 'worry'],
    ],
    choice: {
      ask: 'Teo has read the bank letter. What do you tell him?',
      options: [
        {
          t: 'The truth. The bank is taking the Gull.',
          fx: (s) => (s.f.toldTeo = true),
          note: 'Teo knows what this flight means to you.',
          after: 'You told Teo the truth about the bank, and he never had to guess what you were afraid of.',
          to: 'c1_letter_truth',
        },
        {
          t: "It's nothing. Give me that.",
          fx: (s) => (s.f.hidLetter = true),
          note: 'Teo lets it go. He does not forget it.',
          after: 'You hid the bank letter from Teo, and he wondered what else you were hiding.',
          to: 'c1_letter_hide',
        },
      ],
    },
  },
  c1_letter_truth: {
    amb: 'airstrip',
    shot: 'rosa_snatch_letter',
    lines: [
      ['ROSA', "Twenty-six days. I've known since March.", 'rosa_snatch_letter', '', 'tired'],
      ['TEO', 'You let me paint the tail in April.', 'teo_cart', '', 'shock'],
      ['ROSA', 'It needed paint.', 'rosa_teo_grin', '', 'warm'],
      ['TEO', 'How many flights do we need?', 'teo_cart', '', 'worry'],
      ['ROSA', 'More than we have days.', 'rosa_teo_grin', '', 'tired'],
    ],
    next: 'c1_sam',
  },
  c1_letter_hide: {
    amb: 'airstrip',
    shot: 'rosa_snatch_letter',
    lines: [
      ['ROSA', "Give me that. It's old.", 'rosa_snatch_letter', 'paper', 'stern'],
      ['TEO', "It has Tuesday's date.", 'teo_worried', '', 'worry'],
      ['ROSA', 'Go and see if the doctor wants coffee.', 'rosa_teo_grin', '', 'stern'],
    ],
    next: 'c1_sam',
  },
  c1_sam: {
    here: 'ROSA TEO SAM',
    amb: 'airstrip',
    shot: 'sam_arrives',
    lines: [
      ['SAM', 'Good morning! Please tell me nobody has opened the box.', 'sam_arrives', 'steps', 'warm'],
      ['ROSA', "Nobody's opened it. There's coffee in the hangar. | I wouldn't.", 'sam_rosa', '', 'warm'],
      ['SAM', 'I had some last week. I still think about it.', 'sam_rosa', '', 'sly'],
      ['TEO', 'Four degrees, Doctor. I check it every ten minutes.', 'cooler_display', '', 'warm'],
      ['SAM', "Good. It stays cold for seventy-two hours. After that it's useless, and there is no second box.", 'cooler_display', '', 'stern'],
      ['ROSA', "It's a two-hour flight, Sam. You'll be in Itai for lunch.", 'sam_rosa', '', 'warm'],
      ['SAM', 'Teo. How is your mother?', 'sam_teo', '', 'warm'],
      ['TEO', "She says it's a cold. | She was holding on to the wall when she said it.", 'sam_teo', '', 'worry'],
      ['ROSA', 'How many have the fever up there?', 'sam_rosa', '', 'worry'],
      ['SAM', 'Eleven children. On Sunday we buried two of the old men.', 'sam_serious', '', 'sad'],
      ['SAM', "It travels with the river. If we don't stop it in Itai, the next village gets it, and then the next.", 'sam_serious', '', 'stern'],
      ['TEO', 'My mother carried water for those two men. Every morning.', 'teo_worried', '', 'sad'],
      ['TEO', 'When we land... could she have the first one? | Only the first one.', 'teo_worried', '', 'worry'],
      ['SAM', "The children go first, Teo. I can't move her up because I like you.", 'sam_serious', '', 'sad'],
    ],
    choice: {
      ask: "Teo wants his mother to get the first dose. Sam says children first.",
      options: [
        {
          t: 'Promise Teo his mother goes first.',
          fx: (s) => (s.f.motherFirst = true),
          note: 'Teo will not forget this. Neither will Sam.',
          after: "You promised Teo his mother would go first, and Sam never quite forgave it.",
          to: 'c1_promise',
        },
        {
          t: 'Back Sam. Children first.',
          fx: (s) => (s.f.childrenFirst = true),
          note: 'Sam trusts your judgement. Teo goes quiet.',
          after: 'You backed Sam over Teo, and Sam trusted you with everything after that.',
          to: 'c1_children',
        },
      ],
    },
  },
  c1_promise: {
    amb: 'airstrip',
    shot: 'sam_teo',
    lines: [
      ['ROSA', 'She goes first.', 'sam_rosa', '', 'stern'],
      ['SAM', "That isn't yours to give him, Rosa.", 'sam_serious', '', 'angry'],
      ['ROSA', "It's in my plane.", 'sam_rosa', '', 'stern'],
      ['TEO', "I won't tell her we cut the line. | She'd send it back.", 'teo_worried', '', 'warm'],
    ],
    next: 'c1_luz',
  },
  c1_children: {
    amb: 'airstrip',
    shot: 'sam_teo',
    lines: [
      ['ROSA', 'The children first, Teo.', 'sam_rosa', '', 'sad'],
      ['TEO', "I know. She'd say the same. | I just had to ask.", 'teo_worried', '', 'sad'],
      ['SAM', "She is the first adult. I'll go to her house myself.", 'sam_teo', '', 'warm'],
    ],
    next: 'c1_luz',
  },
  c1_luz: {
    amb: 'airstrip',
    shot: 'cockpit_radio',
    lines: [
      ['LUZ@', "Gull, this is Lume tower. Rosa, tell me you're not still on the ground.", 'cockpit_radio', 'radio', 'sly'],
      ['ROSA', 'Still loading. What do you have?', 'rosa_radio', '', 'calm'],
      ['LUZ@', "A storm front, coming over the western hills. It's early. You have an hour, maybe less.", 'storm_hills', '', 'worry'],
      ['ROSA', "An hour's enough. Thanks, Luz.", 'rosa_radio', '', 'calm'],
    ],
    next: 'c1_grant',
  },
  c1_grant: {
    here: 'ROSA TEO SAM GRANT',
    amb: 'airstrip',
    shot: 'grant_arrives',
    lines: [
      ['GRANT', 'Hello? Excuse me. Is one of you the pilot?', 'grant_arrives', 'car_door', 'worry'],
      ['ROSA', 'What do you need?', 'rosa_wary', '', 'stern'],
      ['GRANT', "Grant Holloway. I'm a geologist. I need a seat on this plane. Today.", 'grant_arrives', '', 'worry'],
      ['ROSA', "It's a medical flight. There's a bus on Thursday.", 'rosa_wary', '', 'stern'],
      ['GRANT', "Five thousand dollars. It's in my jacket. I can count it out right now.", 'grant_cash', '', 'worry'],
      ['TEO', "Rosa. | That's not what the bus costs.", 'teo_stare', '', 'shock'],
      ['ROSA~', "That's three months of the bank leaving me alone.", 'rosa_cash_look', '', 'worry'],
      ['SAM', "Look at his hands. He can't keep them still.", 'grant_hands', '', 'worry'],
    ],
    choice: {
      ask: 'Grant wants a seat. What do you do?',
      options: [
        {
          t: 'Take the money. No questions.',
          fx: (s) => (s.f.cash = true),
          note: 'Grant likes you. So will the bank.',
          after: "You took Grant's money, and asked him nothing.",
          to: 'a_cash',
        },
        {
          t: 'Make him open the case.',
          note: 'Grant resents you. Sam respects you.',
          after: 'You made Grant open his case on the runway.',
          to: 'b_case',
        },
        {
          t: 'Leave him on the airstrip.',
          note: 'He does not argue. He looks at the road.',
          after: 'You left a frightened man standing on the airstrip.',
          to: 'c_leave',
        },
      ],
    },
  },
} };
