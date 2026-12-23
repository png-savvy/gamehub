'use strict';
// Chapter 6: Itai. Who made it, whether the box held, and what to do with the truth.
// Deaths from wounds are settled on arrival. The first person alive in LEADERS speaks for the group.

const LEADERS = ['ROSA', 'TEO', 'SAM', 'GRANT'];
const alive = (s, who) => {
  if (who === 'ROSA') return !s.f.rosaDead;
  if (who === 'TEO') return !s.f.teoDead;
  if (who === 'SAM') return s.f.samWith && !s.f.samDead;
  return !s.f.handed && !s.f.grantDead && !s.f.grantFled;
};
const lead = (s) => LEADERS.find((w) => alive(s, w));
const tier = (s) => (s.f.coolerLost || s.hours <= 0 ? 'lost' : s.hours >= 8 ? 'saved' : 'late');
const hasLedger = (s) => s.f.ledger === 'rosa' || (s.f.ledger === 'grant' && alive(s, 'GRANT'));

function settle(s) {
  const kit = s.items.medkit ? 1 : 0;
  // a doctor who trusts you tells you exactly how to keep the others alive
  const doc = kit + (s.f.samWith && !s.f.samDead && s.bond.sam >= 2 ? 1 : 0);
  if (!s.f.rosaDead && s.injury.rosa >= 2 + doc) s.f.rosaDead = true;
  if (!s.f.teoDead && s.injury.teo >= 3 + doc) (s.f.teoDead = true), (s.f.teoDiedArrival = true);
  if (s.f.samWith && !s.f.samDead && s.injury.sam >= 3 + kit) (s.f.samDead = true), (s.f.samDiedArrival = true);
  if (s.f.samLeft) {
    if (s.f.samRadio || s.f.samKit) s.f.samFoundAlive = true;
    else s.f.samDead = true;
  }
  if (!s.f.handed && !s.f.grantDead && s.injury.grant >= 3 + doc) (s.f.grantDead = true), (s.f.grantDiedArrival = true);
  // a dead man's ledger passes to whoever is still in the boat
  if (s.f.ledger === 'grant' && !s.f.handed && s.f.grantDead) s.f.ledger = 'rosa';
  if (s.f.handed && s.f.grantDead && s.f.ledger === 'grant') s.f.ledger = 'vargas';
  s.f.tier = tier(s);
}

module.exports = {
  helpers: { alive, lead, tier, hasLedger, settle },
  nodes: {
    c6_open: {
      ch: 5,
      amb: 'village_evening',
      shot: 'itai_arrival',
      fx: settle,
      lines: [
        (s) => !lead(s) && ['LUZ@', 'Gull, this is Lume. Rosa, come in. Anybody. Please come in.', 'empty_canoe', 'static'],
        (s) => lead(s) && ['TEO', 'Itai. That is Itai. Those are my houses. My people.', 'itai_arrival', 'village_voices'],
        (s) => lead(s) && s.f.teoDead && [lead(s), "Itai. Teo's village. He should be the one seeing this.", 'itai_arrival'],
      ],
      next: (s) => (!lead(s) ? 'c6_end' : s.f.teoDiedArrival ? 'c6_teo_dies' : s.f.samDiedArrival ? 'c6_sam_dies' : s.f.grantDiedArrival ? 'c6_grant_dies' : 'c6_box'),
    },
    c6_teo_dies: {
      amb: 'village_evening',
      shot: 'teo_dying',
      lines: [
        ['TEO', 'Rosa... I can see my house. Tell Mama... I brought it.', 'teo_dying'],
        (s) => s.f.promise && ['TEO', 'You still owe me... a flying lesson.', 'teo_dying'],
        [(s) => lead(s), 'Teo? Teo. Stay with me. Teo!', 'teo_still'],
      ],
      next: (s) => (s.f.samDiedArrival ? 'c6_sam_dies' : s.f.grantDiedArrival ? 'c6_grant_dies' : 'c6_box'),
    },
    c6_sam_dies: {
      amb: 'village_evening',
      shot: 'sam_dying',
      lines: [
        ['SAM', 'Ah. There it is. The village. You see? I told you we would make it.', 'sam_dying'],
        (s) => s.f.notebook && ['SAM', 'You have my notebook. You know what to do.', 'sam_notebook_hand'],
        ['SAM', 'Adaeze... I was the truck...', 'sam_still'],
      ],
      next: (s) => (s.f.grantDiedArrival ? 'c6_grant_dies' : 'c6_box'),
    },
    c6_grant_dies: {
      amb: 'village_evening',
      shot: 'grant_dying',
      lines: [
        ['GRANT', "Funny. I always thought I'd die somewhere with air conditioning.", 'grant_dying'],
        ['GRANT', 'The ledger. Make it count. Make me... worth something.', 'grant_dying'],
      ],
      next: 'c6_box',
    },
    c6_box: {
      amb: 'village_evening',
      shot: (s) => (s.f.coolerLost ? 'empty_hands' : 'cooler_village'),
      lines: [
        (s) =>
          s.f.coolerLost
            ? [[lead(s), 'We have nothing. We came all this way, and we have nothing to give them.', 'empty_hands']]
            : s.f.tier === 'saved'
              ? [
                  [lead(s) === 'SAM' ? 'SAM' : alive(s, 'SAM') ? 'SAM' : lead(s), 'Four degrees. Still four degrees. It held. It held!', 'cooler_village'],
                ]
              : [
                  [alive(s, 'SAM') ? 'SAM' : lead(s), 'Nine degrees. Too warm for too long. Some of these doses are spoiled.', 'cooler_warm'],
                  [alive(s, 'SAM') ? 'SAM' : lead(s), "There won't be enough for everyone.", 'cooler_warm'],
                ],
        (s) =>
          !s.f.coolerLost &&
          !alive(s, 'SAM') &&
          (s.f.notebook
            ? [lead(s), "Sam's notebook. Every dose, every name. Alright, Sam. Let's do this your way.", 'notebook_vaccines']
            : [lead(s), "Sam always made it look easy. I don't even know where to start.", 'vaccines_struggle']),
        (s) =>
          alive(s, 'TEO')
            ? s.f.coolerLost || s.f.tier === 'late'
              ? ['TEO', 'Mama. Mama, I am here. I am sorry. I am so sorry.', 'teo_mother_sad']
              : ['TEO', 'Mama! Mama, I am here. We brought it. We brought it!', 'teo_mother']
            : [lead(s), "Teo's mother is waiting at the water. She already knows. Look at her face.", 'mother_waits'],
        // the first-dose promise from the airstrip
        (s) => {
          if (s.f.coolerLost || !alive(s, 'ROSA')) return null;
          if (s.f.motherFirst)
            return s.f.tier === 'saved'
              ? [['ROSA', 'First dose. I promised him on the airstrip.', 'teo_mother'], ['TEO', 'You kept it. Rosa, you kept it.', 'teo_mother']]
              : [
                  ['ROSA', 'I promised Teo his mother goes first. I am keeping that promise.', 'teo_mother_sad'],
                  alive(s, 'SAM') ? ['SAM', 'Then a child goes without, Rosa. You know that.', 'cooler_warm'] : ['ROSA~', 'Somewhere in this village a child goes without. Because of me.', 'cooler_warm'],
                ];
          if (s.f.childrenFirst)
            return s.f.tier === 'saved'
              ? [['ROSA', 'Children first, like we said. There is enough for her after.', 'teo_mother']]
              : [['ROSA', 'Children first. Like we agreed.', 'teo_mother_sad'], alive(s, 'TEO') ? ['TEO', 'I know. I know. I just wanted her to be one of them.', 'teo_mother_sad'] : null].filter(Boolean);
          return null;
        },
      ],
      next: (s) => (s.f.coolerLost ? 'c6_mourn' : 'c6_clinic'),
    },
    c6_clinic: {
      amb: 'village_evening',
      shot: 'clinic_line',
      lines: [
        (s) => alive(s, 'TEO') && ['ANA', 'My son. My crazy son. You came down the river in a flood?', 'ana_teo'],
        (s) => alive(s, 'TEO') && ['TEO', 'Rosa brought us. Well. Rosa crashed us. Then she brought us.', 'ana_teo'],
        (s) => !alive(s, 'TEO') && ['ANA', 'Where is my son? Where is Teo?', 'ana_alone'],
        (s) => !alive(s, 'TEO') && [lead(s), 'Ana. I am so sorry. He carried this box the whole way. For you.', 'ana_alone'],
        [(s) => (alive(s, 'SAM') ? 'SAM' : lead(s)), 'Children first. Then the old ones. Then everybody else. One line, please!', 'clinic_line'],
        ['ANA', 'Line up! You heard the doctor. Little Davi, stop crying, it is only a pinch.', 'clinic_kids'],
        (s) =>
          s.f.tier === 'late'
            ? [[(s2) => (alive(s2, 'SAM') ? 'SAM' : lead(s2)), 'Forty doses good. Forty. For sixty people. God forgive me for choosing.', 'clinic_short']]
            : [[(s2) => (alive(s2, 'SAM') ? 'SAM' : lead(s2)), 'Enough for everyone. Enough for everyone, and some for the next village.', 'clinic_full']],
        (s) => alive(s, 'TEO') && ['TEO', 'Mama. Your turn. No, no excuses. Arm.', 'teo_mother_shot'],
        (s) => alive(s, 'TEO') && ['ANA', 'Only a cold, I said. And look. My son brought half the world to fix a cold.', 'teo_mother_shot'],
      ],
      next: 'c6_evening',
    },
    c6_mourn: {
      amb: 'village_evening',
      shot: 'village_sick',
      lines: [
        ['ANA', 'There is no box? Nothing? Then what did you come for?', 'ana_angry'],
        (s) => (alive(s, 'TEO') ? ['TEO', 'For you, Mama. We came for you. And we lost it in the river.', 'ana_teo_sad'] : [lead(s), 'We came for you. For Teo. And the river took it.', 'ana_alone']),
        ['ANA', 'The river takes everything here. It took the fish. Now it takes the children.', 'village_sick'],
        [(s) => lead(s), 'Then we stay. We do what we can with what we have.', 'village_sick'],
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
                ['ROSA', 'Three days ago my biggest problem was a letter from the bank.', 'village_fire', 'fire_crackle'],
                alive(s, 'TEO') && ['TEO', 'And now?', 'teo_fire_night'],
                alive(s, 'TEO') && ['ROSA', 'Now I have about nine problems. The bank is number ten.', 'village_fire'],
              ].filter(Boolean)
            : [[lead(s), 'Rosa should be here. She would know what to say. She always had something to say.', 'village_fire', 'fire_crackle']],
        (s) => alive(s, 'SAM') && ['SAM', 'You know what my mother used to say? The river does not care who is right. Only who is still swimming.', 'sam_fire_night'],
        (s) => alive(s, 'GRANT') && ['GRANT', 'I do not know what happens to me now. For the first time in six years, I do not know.', 'grant_fire_night'],
      ],
      next: (s) => (alive(s, 'GRANT') && !s.f.bound && s.bond.grant <= 0 && ['ROSA', 'TEO', 'SAM'].some((w) => alive(s, w)) ? 'c6_flee' : 'c6_choice'),
    },
    c6_flee: {
      amb: 'village_night',
      shot: 'grant_sneaks',
      fx: (s) => {
        s.f.grantFled = true;
        if (hasLedger(s) || s.f.ledger === 'rosa') s.f.ledger = 'fled';
        s.f.cash = false;
      },
      lines: [
        [(s) => lead(s), "Where's Grant? His hammock is empty.", 'empty_hammock'],
        (s) =>
          alive(s, 'TEO')
            ? ['TEO', 'A canoe is gone from the landing. And so is the ledger.', 'canoe_gone']
            : [(s2) => lead(s2), 'A canoe is gone from the landing. And so is the ledger.', 'canoe_gone'],
      ],
      next: 'c6_choice',
    },
    c6_choice: {
      amb: 'village_night',
      shot: (s) => (hasLedger(s) ? 'ledger_firelight' : 'village_fire'),
      lines: [
        (s) =>
          hasLedger(s)
            ? [
                [lead(s), 'So. The ledger. Every name. Every bribe.', 'ledger_firelight'],
                ['TEO', 'There is a police captain here tonight. He came up the river this afternoon.', 'police_captain'],
              ]
            : [[lead(s), 'Vargas is still out there. And the river is still orange.', 'village_fire']],
      ],
      choice: {
        ask: (s) => (hasLedger(s) ? 'What do you do with the ledger?' : 'What do you tell the village?'),
        options: [
          {
            t: 'Give it to the police captain.',
            if: hasLedger,
            fx: (s) => (s.f.final = 'police'),
            note: 'The captain takes the ledger.',
            after: 'You handed the ledger to the police captain. His name was on page twelve.',
            to: 'c6_police',
          },
          {
            t: (s) => (s.items.radio ? 'Radio Luz. Get it to a journalist.' : 'Take it to the newspapers yourself.'),
            if: hasLedger,
            fx: (s) => (s.f.final = 'journalist'),
            note: 'The ledger goes to the press.',
            after: (s) => (s.f.journalist ? 'You sent the ledger to Marisol Pena, like Grant asked.' : 'You sent the ledger to the newspapers.'),
            to: 'c6_journalist',
          },
          {
            t: 'Burn it. End this here.',
            if: hasLedger,
            fx: (s) => (s.f.final = 'burn'),
            note: 'Nobody will ever read it.',
            after: 'You burned the ledger.',
            to: 'c6_burn',
          },
          {
            t: 'Sell it back to Vargas.',
            if: (s) => hasLedger(s) && !s.f.vargasDead,
            fx: (s) => ((s.f.final = 'sell'), (s.f.cash = true), (s.f.sold = true)),
            note: 'You are rich now.',
            after: 'You sold the ledger back to Vargas.',
            to: 'c6_sell',
          },
          {
            t: 'Tell them the truth about the mine.',
            if: (s) => !hasLedger(s),
            fx: (s) => (s.f.final = 'truth'),
            note: 'Itai knows what poisoned the river.',
            after: 'You told Itai the truth about the mine.',
            to: 'c6_truth',
          },
          {
            t: 'Say nothing. Let them heal.',
            if: (s) => !hasLedger(s),
            fx: (s) => (s.f.final = 'quiet'),
            note: 'Some things stay in the jungle.',
            after: 'You kept the truth about the mine to yourself.',
            to: 'c6_quiet',
          },
        ],
      },
    },
    c6_police: {
      amb: 'village_night',
      shot: 'captain_ledger',
      lines: [
        [(s) => lead(s), 'Captain. This is everything Vargas has done. It is all in here.', 'captain_ledger'],
        (s) => s.f.journalist && [(s2) => lead(s2), "Grant said never the police. I hope he was wrong.", 'captain_ledger'],
        ['TEO', 'He is smiling. Why is he smiling?', 'captain_smiles'],
      ],
      next: 'c6_end',
    },
    c6_journalist: {
      amb: 'village_night',
      shot: (s) => (s.items.radio ? 'radio_luz' : 'ledger_pack'),
      lines: [
        (s) =>
          s.items.radio
            ? [
                s.f.journalist
                  ? [lead(s), 'Luz. It is me. I need you to find a journalist called Marisol Pena. Tonight.', 'radio_luz', 'radio']
                  : [lead(s), 'Luz. It is me. I need a journalist. An honest one. Tonight.', 'radio_luz', 'radio'],
                ['LUZ@', 'Rosa? Oh, thank God. You find me a reason, I will find you anybody.', 'radio_luz'],
              ]
            : s.f.journalist
              ? [[lead(s), 'First boat out tomorrow. I carry this to the capital myself. To Marisol Pena.', 'ledger_pack']]
              : [[lead(s), 'First boat out tomorrow. I carry this to the capital myself, and I find a newspaper that is not afraid.', 'ledger_pack']],
      ],
      next: 'c6_end',
    },
    c6_burn: {
      amb: 'village_night',
      shot: 'ledger_burns',
      lines: [
        [(s) => lead(s), 'Enough people have died for this book.', 'ledger_burns', 'fire_crackle'],
        ['TEO', 'And Vargas?', 'teo_fire_night'],
        [(s) => lead(s), 'Vargas gets to wake up tomorrow and not know where it went. Let him sweat.', 'ledger_burns'],
      ],
      next: 'c6_end',
    },
    c6_sell: {
      amb: 'village_night',
      shot: 'radio_vargas',
      lines: [
        [(s) => lead(s), 'Vargas. You want your book back? It is going to cost you.', 'radio_vargas', 'radio'],
        ['VARGAS', 'Now you are speaking my language, pilot. Name a number.', 'vargas_radio_smile'],
        (s) => alive(s, 'TEO') && ['TEO', 'You are selling him my river.', 'teo_disgust'],
      ],
      next: 'c6_end',
    },
    c6_truth: {
      amb: 'village_night',
      shot: 'village_meeting',
      lines: [
        [(s) => lead(s), 'Your river is orange because of a man called Vargas. His mine is poisoning you.', 'village_meeting'],
        ['TEO', 'They are angry. Good. They should be angry.', 'village_angry'],
      ],
      next: 'c6_end',
    },
    c6_quiet: {
      amb: 'village_night',
      shot: 'village_quiet',
      lines: [
        [(s) => lead(s), 'They have enough to carry tonight. The truth can wait.', 'village_quiet'],
        (s) => alive(s, 'TEO') && ['TEO', 'It can. But it won\'t.', 'teo_fire_night'],
      ],
      next: 'c6_end',
    },
    c6_end: {
      amb: 'village_dawn',
      shot: 'dawn_river',
      lines: [],
      end: true,
    },
  },
};
