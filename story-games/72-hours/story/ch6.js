'use strict';
// Chapter 6: Itai. Who got there, whether the box held, and what to do with what they know.
// Wounds are settled on arrival. If Rosa is gone, the next one alive speaks for the group.
const LEADERS = ['ROSA', 'TEO', 'SAM', 'GRANT'];
const alive = (s, who) => {
  if (who === 'ROSA') return !s.f.rosaDead;
  if (who === 'TEO') return !s.f.teoDead;
  if (who === 'SAM') return !!s.f.samWith && !s.f.samDead;
  return !s.f.handed && !s.f.grantDead && !s.f.grantFled;
};
const lead = (s) => LEADERS.find((w) => alive(s, w));
const doc = (s) => (alive(s, 'SAM') ? 'SAM' : lead(s));
const teo = (s) => alive(s, 'TEO');
const hasLedger = (s) => s.f.ledger === 'rosa' || (s.f.ledger === 'grant' && alive(s, 'GRANT'));

function settle(s) {
  const kit = s.items.medkit ? 1 : 0;
  // a doctor who trusts you tells you how to keep the others alive
  const care = kit + (alive(s, 'SAM') && s.bond.sam >= 2 ? 1 : 0);
  if (!s.f.rosaDead && s.injury.rosa >= 2 + care) s.f.rosaDead = s.f.rosaDied = true;
  if (s.injury.teo >= 3 + care) s.f.teoDead = s.f.teoDied = true;
  if (alive(s, 'SAM') && s.injury.sam >= 3 + kit) s.f.samDead = s.f.samDied = true;
  if (s.f.samLeft && !s.f.samDead) (s.f.samRadio || s.f.samKit) && !s.f.samTaken ? (s.f.samFoundAlive = true) : (s.f.samDead = true);
  if (!s.f.handed && !s.f.grantDead && s.injury.grant >= 3 + care) s.f.grantDead = s.f.grantDied = true;
  // a dead man's book stays in the boat
  if (s.f.ledger === 'grant' && s.f.grantDead) s.f.ledger = s.f.handed ? 'vargas' : 'rosa';
  s.f.tier = s.f.coolerLost || s.hours <= 0 ? 'lost' : s.hours >= 8 ? 'saved' : 'late';
  if (s.hours <= 0) s.f.coolerLost ||= 'warm'; // it arrived, but it is no use to anybody
}
const afterGrant = 'c6_box',
  afterSam = (s) => (s.f.grantDied ? 'c6_grant_dies' : afterGrant),
  afterTeo = (s) => (s.f.samDied ? 'c6_sam_dies' : afterSam(s));

module.exports = {
  helpers: { alive, lead, hasLedger, settle },
  nodes: {
    c6_open: {
      amb: 'village_evening',
      shot: 'itai_arrival',
      fx: settle,
      lines: [
        (s) => lead(s) && ['TEO', "There. The blue one. | That's my house.", 'itai_arrival', '', s.f.teoDead ? 'tired' : 'warm'],
        (s) => lead(s) && s.f.rosaDied && ['TEO', "Rosa, look. We're here. | Rosa?", 'rosa_arrival', '', 'worry'],
      ],
      next: (s) => (!lead(s) ? 'c6_adrift' : s.f.teoDied ? 'c6_teo_dies' : afterTeo(s)),
    },
    // nobody is left: the boat comes in by itself
    c6_adrift: {
      amb: 'tower',
      shot: 'tower',
      lines: [
        ['LUZ', 'Gull, this is Lume. Somebody pick up. | Anybody.', 'tower', 'static', 'worry'],
        ['LUZ', "Itai says there's a boat on their beach. | They say it's empty.", 'luz_close', '', 'sad'],
      ],
      next: 'c6_end',
    },
    c6_teo_dies: {
      amb: 'village_evening',
      shot: 'teo_dying',
      lines: [
        ['TEO', 'Tell her I carried it. | I carried it most of the way.', 'teo_dying', '', 'tired'],
        (s) => s.f.promise && ['TEO', 'You still owe me a lesson.', 'teo_dying', '', 'tired'],
        [lead, "Teo. | Teo, we're here. We're here.", 'lead_dying', '', 'sad'],
      ],
      next: afterTeo,
    },
    c6_sam_dies: {
      amb: 'village_evening',
      shot: 'sam_dying',
      lines: [
        ['SAM', "Lunch, you said. | You're only two days late.", 'sam_dying', '', 'tired'],
        (s) => s.f.notebook && ['SAM', 'You have my notebook. The small ones get half.', 'sam_dying', '', 'tired'],
        (s) => (s.f.talkSam ? ['SAM', 'Tell them the truck came.', 'sam_dying', '', 'warm'] : ['SAM', 'The children first. Promise me.', 'sam_dying', '', 'tired']),
      ],
      next: afterSam,
    },
    c6_grant_dies: {
      amb: 'village_evening',
      shot: 'grant_dying',
      lines: [
        ['GRANT', 'I always thought it would be a heart attack. | In an office.', 'grant_dying', '', 'tired'],
        (s) => hasLedger(s) && ['GRANT', 'Do something with the book. Please. | Make it add up.', 'grant_dying', '', 'sad'],
      ],
      next: afterGrant,
    },
    c6_box: {
      amb: 'village_evening',
      shot: 'itai_landed',
      lines: [
        (s) =>
          s.f.coolerLost === 'warm'
            ? [doc(s), "Nineteen degrees. | It's just water now. It's just very expensive water.", 'cooler_itai', '', 'sad']
            : s.f.coolerLost
              ? [lead(s), 'All this way, and my hands are empty.', 'lead_itai', '', 'sad']
              : s.f.tier === 'saved'
                ? [doc(s), "Four degrees. | It's still four degrees!", 'cooler_itai', 'latch', 'shock']
                : [
                    [doc(s), 'Nine degrees. How long has it been at nine degrees?', 'cooler_itai', 'latch', 'worry'],
                    [doc(s), "Some of these will still work. | There won't be enough.", 'lead_itai', '', 'sad'],
                  ],
        (s) =>
          !s.f.coolerLost &&
          !alive(s, 'SAM') &&
          (s.f.notebook
            ? [lead(s), "He wrote it all down. Every name. All right, Sam. We'll do it your way.", 'notebook', 'paper', 'sad']
            : [lead(s), "Sam always did this part. | I don't even know which end to hold.", 'lead_itai', '', 'worry']),
        (s) =>
          teo(s)
            ? s.f.tier === 'saved'
              ? ['TEO', "Mama! We've got it. Look, we've got it!", 'teo_ana', '', 'warm']
              : ['TEO', "Mama. | I'm sorry. We were too slow.", 'teo_ana', '', 'sad']
            : [lead(s), "That's his mother, by the water. | She's counting us.", 'ana_waits', '', 'sad'],
        // what was promised at the airstrip
        (s) => {
          if (s.f.coolerLost || !alive(s, 'ROSA')) return null;
          const saved = s.f.tier === 'saved';
          if (s.f.motherFirst)
            return [
              ['ROSA', 'The first one is hers. I promised him on the runway.', 'rosa_itai', '', 'stern'],
              saved
                ? teo(s) && ['TEO', 'You remembered.', 'teo_ana', '', 'warm']
                : alive(s, 'SAM')
                  ? ['SAM', 'Then some child goes without. I want you to know that, Rosa.', 'sam_itai', '', 'sad']
                  : ['ROSA~', "Somewhere in this line there's a child who won't get one. | I picked.", 'clinic_line', '', 'sad'],
            ].filter(Boolean);
          return saved
            ? ['ROSA', "Children first, like we said. | There's enough for her too.", 'rosa_itai', '', 'warm']
            : [['ROSA', 'Children first. We agreed.', 'rosa_itai', '', 'sad'], teo(s) && ['TEO', 'I know we did. | I know.', 'teo_ana', '', 'sad']].filter(Boolean);
        },
      ],
      next: (s) => (s.f.coolerLost ? 'c6_mourn' : 'c6_clinic'),
    },
    c6_clinic: {
      amb: 'village_evening',
      shot: 'clinic_line',
      lines: [
        (s) =>
          teo(s)
            ? [
                ['ANA', 'You came down that river? | In that?', 'ana_close', '', 'shock'],
                ['TEO', 'We flew the first part.', 'teo_ana', '', 'sly'],
              ]
            : [
                ['ANA', "Where's my son?", 'ana_close', '', 'worry'],
                [lead(s), "He carried it, Ana. The whole way. | I'm so sorry.", 'lead_ana', '', 'sad'],
              ],
        [doc, 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'stern'],
        ['ANA', "You heard. One line. Davi, stop crying. It's smaller than a mosquito.", 'clinic_line', '', 'stern'],
        (s) =>
          s.f.tier === 'saved'
            ? [doc(s), "There's enough. | There's enough for everybody here, and for the next village too.", 'clinic_doc', '', 'warm']
            : [doc(s), 'Forty good ones. | There are sixty people in this line.', 'clinic_doc', '', 'sad'],
        (s) => teo(s) && ['TEO', 'Your turn, Mama. Give me your arm.', 'teo_ana', '', 'warm'],
        (s) => teo(s) && ['ANA', 'I told you. It was only a cold.', 'ana_close', '', 'sly'],
      ],
      next: 'c6_evening',
    },
    c6_mourn: {
      amb: 'village_evening',
      shot: 'itai_landed',
      lines: [
        (s) => (teo(s) ? ['ANA', "Where's the box, Teo?", 'ana_close', '', 'worry'] : ['ANA', "Where's my son?", 'ana_close', '', 'worry']),
        (s) =>
          teo(s)
            ? s.f.coolerLost === 'warm'
              ? ['TEO', "It's here, Mama. It's no good. It got too warm.", 'teo_ana', '', 'sad']
              : ['TEO', "It's in the river, Mama. | We had it, and we lost it.", 'teo_ana', '', 'sad']
            : [lead(s), "We lost him, Ana. | And we lost the medicine.", 'lead_ana', '', 'sad'],
        ['ANA', 'First the river took the fish. Then it took the old men. | Now you tell me this.', 'ana_close', '', 'sad'],
        [lead, "Then tell us what needs carrying. We'll stay, and we'll carry it.", 'lead_itai', '', 'stern'],
      ],
      next: 'c6_evening',
    },
    c6_evening: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        (s) =>
          alive(s, 'ROSA')
            ? [
                ['ROSA', 'Three days ago, all I had to worry about was a letter.', 'village_fire', '', 'tired'],
                teo(s) && ['TEO', 'And now?', 'teo_village', '', 'calm'],
                teo(s) && ['ROSA', "Now I've lost the letter.", 'rosa_village', '', 'sly'],
              ].filter(Boolean)
            : [lead(s), "Rosa should be here. | She'd say something rude about the coffee.", 'village_fire', '', 'sad'],
        (s) => alive(s, 'SAM') && ['SAM', "My mother used to say, a river doesn't ask you who is right. | It asks you who can swim.", 'sam_village', '', 'tired'],
        (s) => alive(s, 'GRANT') && ['GRANT', "I don't know what I'm doing tomorrow. For six years, I've always known what I was doing tomorrow.", 'grant_village', '', 'worry'],
      ],
      next: (s) => (alive(s, 'GRANT') && !s.f.bound && s.bond.grant <= 0 && lead(s) !== 'GRANT' ? 'c6_flee' : 'c6_choice'),
    },
    c6_flee: {
      amb: 'village_night',
      shot: 'empty_hammock',
      fx: (s) => {
        s.f.tookBook = hasLedger(s);
        s.f.grantFled = true;
        if (s.f.tookBook) s.f.ledger = 'fled';
      },
      lines: [
        [lead, "Where's Grant? | His hammock's empty.", 'empty_hammock', '', 'worry'],
        (s) => [teo(s) ? 'TEO' : lead(s), s.f.tookBook ? "There's a canoe gone. | And the book's gone with it." : "There's a canoe gone. | He didn't even wake anybody up.", 'empty_hammock', '', 'angry'],
      ],
      next: 'c6_choice',
    },
    c6_choice: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        (s) =>
          hasLedger(s)
            ? [
                [lead(s), "Everybody he ever paid. | It doesn't weigh anything.", 'ledger_closeup', '', 'stern'],
                ['RUIZ', 'Good evening. Captain Ruiz, provincial police. I heard about your plane.', 'ruiz_arrives', 'steps', 'warm'],
                ['RUIZ', 'I also heard there was a book.', 'ruiz_close', '', 'calm'],
              ]
            : [
                [lead(s), s.f.vargasDead ? "Vargas is gone. | The river's still orange." : "Vargas is still up there. | And that river's still orange.", 'river_night', '', 'stern'],
                s.f.photos && alive(s, 'SAM') && ['SAM', 'I took pictures, from the plane. The mine, the river, the men pointing at us.', 'sam_village', '', 'stern'],
              ].filter(Boolean),
      ],
      choice: {
        ask: (s) => (hasLedger(s) ? 'What do you do with the ledger?' : 'What do you do about the river?'),
        options: [
          {
            t: 'Give it to Captain Ruiz.',
            if: hasLedger,
            fx: (s) => (s.f.final = 'police'),
            note: 'He already has his hand out.',
            after: 'You gave the ledger to Captain Ruiz. His name was on page twelve.',
            to: 'c6_police',
          },
          {
            t: (s) => (s.items.radio ? 'Radio Luz, and get it to a reporter.' : 'Take it to a newspaper yourself.'),
            if: hasLedger,
            fx: (s) => (s.f.final = 'press'),
            note: 'Captain Ruiz stops smiling.',
            after: (s) => (s.f.journalist ? 'You got the ledger to Marisol Peña, the way Grant asked.' : 'You got the ledger to a newspaper.'),
            to: 'c6_press',
          },
          {
            t: 'Burn it. It ends here.',
            if: hasLedger,
            fx: (s) => (s.f.final = 'burn'),
            note: 'Nobody will ever read it now.',
            after: 'You burned the ledger.',
            to: 'c6_burn',
          },
          {
            t: 'Sell it back to Vargas.',
            if: (s) => hasLedger(s) && !s.f.vargasDead,
            fx: (s) => Object.assign(s.f, { final: 'sell', sold: true }),
            note: 'You are rich now.',
            after: 'You sold the ledger back to Vargas.',
            to: 'c6_sell',
          },
          {
            t: "Send Sam's pictures to a newspaper.",
            if: (s) => !hasLedger(s) && s.f.photos && alive(s, 'SAM'),
            fx: (s) => Object.assign(s.f, { final: 'press', pictures: true }),
            note: 'Every one of them has a date on it.',
            after: "You sent Sam's pictures of the mine to a newspaper.",
            to: 'c6_pictures',
          },
          {
            t: 'Tell the village what the mine did.',
            if: (s) => !hasLedger(s),
            fx: (s) => (s.f.final = 'truth'),
            note: 'It is very quiet around the fire.',
            after: 'You told Itai what was in its water.',
            to: 'c6_truth',
          },
          {
            t: 'Say nothing. Let them rest.',
            if: (s) => !hasLedger(s),
            fx: (s) => (s.f.final = 'quiet'),
            note: 'Not tonight.',
            after: 'You kept what you knew about the river to yourself.',
            to: 'c6_quiet',
          },
        ],
      },
    },
    c6_police: {
      amb: 'village_night',
      shot: 'ruiz_arrives',
      lines: [
        [lead, 'This is everything Vargas ever paid for.', 'ruiz_arrives', '', 'stern'],
        (s) => s.f.journalist && [lead(s), 'Grant said not the police. | I hope he was wrong.', 'lead_village', '', 'worry'],
        ['RUIZ', "Thank you. | I'll begin with page twelve.", 'ruiz_close', 'paper', 'sly'],
        (s) => teo(s) && ['TEO', 'He went straight to it. | How did he know which page?', 'teo_village', '', 'worry'],
      ],
      next: 'c6_end',
    },
    c6_press: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        (s) =>
          s.items.radio
            ? [
                [lead(s), s.f.journalist ? 'Lume, this is Gull. Luz, I need you to find Marisol Peña. Tonight.' : "Lume, this is Gull. Luz, I need a reporter. One who isn't afraid of anybody.", 'lead_radio', 'radio_on', 'stern'],
                alive(s, 'ROSA') ? ['LUZ@', "Rosa? You're alive? | I've been calling you for three days!", 'lead_radio', 'radio', 'shock'] : ['LUZ@', "Who is this? | Where's Rosa?", 'lead_radio', 'radio', 'worry'],
              ]
            : [lead(s), s.f.journalist ? "There's a boat at first light. I'm taking this to Marisol Peña myself." : "There's a boat at first light. I'll find a newspaper that isn't afraid of him.", 'lead_village', '', 'stern'],
      ],
      next: 'c6_end',
    },
    c6_pictures: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        ['SAM', 'They all have the date on them. | Let somebody explain the date.', 'photos', 'paper', 'stern'],
        ['ANA', 'Put our name on it. Itai. And spell it right.', 'ana_village', '', 'stern'],
      ],
      next: 'c6_end',
    },
    c6_burn: {
      amb: 'village_night',
      shot: 'ledger_burns',
      lines: [
        [lead, 'Enough people have died over this.', 'ledger_burns', 'fire_start', 'tired'],
        (s) => teo(s) && ['TEO', s.f.vargasDead ? 'And all those judges?' : 'And Vargas?', 'teo_village', '', 'angry'],
        (s) => [lead(s), s.f.vargasDead ? "They'll never know where it went. | Let them lie awake." : "He'll never know where it went. | Let him lie awake.", 'ledger_burns', '', 'stern'],
      ],
      next: 'c6_end',
    },
    c6_sell: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        [lead, "Captain Ruiz. You know how to reach him, don't you? | Call him.", 'lead_village', '', 'stern'],
        ['RUIZ', '...I might have a number.', 'ruiz_close', 'radio_on', 'sly'],
        ['VARGAS@', 'At last. A sensible person. | How much would you like?', 'ruiz_radio', 'radio', 'warm'],
        (s) => teo(s) && ['TEO', "That's my river you're selling.", 'teo_village', '', 'angry'],
      ],
      next: 'c6_end',
    },
    c6_truth: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        [lead, "It's the mine. It's in the water, and it's in the fish. It's called mercury, and Vargas put it there.", 'lead_village', '', 'stern'],
        ['ANA', 'We know who he is. | Nobody ever told us what he did.', 'ana_village', '', 'angry'],
      ],
      next: 'c6_end',
    },
    c6_quiet: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        [lead, "Not tonight. They've got enough to carry.", 'lead_village', '', 'tired'],
        (s) => (teo(s) ? ['TEO', 'Then when?', 'teo_village', '', 'stern'] : ['ANA', "What aren't you telling me?", 'ana_village', '', 'worry']),
      ],
      next: 'c6_end',
    },
    c6_end: { amb: 'village_night', shot: 'village_dawn', lines: [], next: (s) => require('./endings').pick(s) },
  },
};
