'use strict';
// Road A, the other half: Sam left at the wreck (a1b), and everything after "Free Grant" (a2).

module.exports = {
  // ---------- leave Sam: the ridge ----------
  a1b: {
    a1b_leave: {
      amb: 'jungle_day',
      shot: 'sam_alone',
      here: 'ROSA TEO SAM GRANT',
      lines: [
        ['ROSA', 'Water. Crackers. My jacket. Two days, Sam, and somebody comes back for you.', 'sam_alone', '', 'sad'],
        (s) => s.f.medkit && ['ROSA', "Keep the first aid kit. You'd only tell us we were using it wrong.", 'sam_alone', '', 'warm'],
        ['TEO', "There's two radios. He gets the good one.", 'teo_angry', '', 'stern'],
        ['TEO', "You don't leave a person in the forest. My mother is going to ask me where he is.", 'teo_angry', '', 'angry'],
        ['SAM', 'Then tell her the doctor made you go. Take her the box, Teo.', 'sam_alone', '', 'warm'],
      ],
      next: 'a1b_night',
    },
    a1b_night: {
      amb: 'night_jungle',
      shot: 'roots_night',
      here: 'ROSA TEO GRANT',
      lines: [
        ['GRANT', 'What is that? Is somebody screaming?', 'roots_night', 'howlers', 'afraid'],
        ['TEO', "Monkeys. They shout so they don't have to fight.", 'teo_night_roots', '', 'calm'],
        ['GRANT', 'Does it work?', 'grant_night_roots', '', 'worry'],
        ['TEO', 'My grandmother says a woman lives in the river. She counts what you take out of the forest.', 'teo_night_roots', '', 'calm'],
        ['TEO', "If it's too much, she takes something back. | She never tells you what.", 'teo_legend', '', 'worry'],
        ['ROSA', "Sam's alone back there. | I hope she isn't counting tonight.", 'rosa_night_roots', '', 'sad'],
      ],
      next: 'a1b_ridge',
    },
    a1b_ridge: {
      card: { title: 'The Ridge', when: 'Day 2, 6:00 in the morning', where: 'High above the Serpa', goal: 'Reach Itai on foot', cost: 19 },
      amb: 'wind_high',
      shot: 'ridge_climb',
      lines: [
        ['TEO', 'He gets up at five. Every day. He gets up at five, and he complains about it.', 'teo_ridge', '', 'sad'],
        ['GRANT', 'You said the ridge was safe.', 'grant_ridge', '', 'tired'],
        ['TEO', 'It is safe. I never said it was flat.', 'teo_ridge', '', 'sly'],
        ['TEO', "Stop. Nobody run. | She's right there. On the path.", 'jaguar', 'growl', 'afraid'],
      ],
      choice: {
        ask: 'There is a jaguar on the path.',
        options: [
          {
            t: 'Fire the flare at it.',
            no: (s) => (s.f.flare ? '' : 'You left the flare gun in the plane.'),
            fx: (s) => (s.f.flareUsed = true),
            note: 'She runs. That was your only flare.',
            after: 'You fired your only flare at a jaguar, and the whole valley saw it.',
            to: 'a1b_flare',
          },
          { t: 'Stand tall, and make noise.', fx: (s) => (s.f.shouted = true), note: 'Teo has never seen anybody do that.', after: 'You shouted at a jaguar until it got bored.', to: 'a1b_stand' },
          { t: 'Back away, and go around.', fx: (s) => (s.hours -= 1), note: 'She lets you go. It takes an hour.', after: 'You went the long way around a jaguar.', to: 'a1b_back' },
        ],
      },
    },
    a1b_flare: {
      amb: 'wind_high',
      shot: 'flare_jaguar',
      lines: [
        ['ROSA', 'Cover your eyes!', 'flare_jaguar', 'flare', 'stern'],
        ['TEO', "She's gone. | And everybody for ten kilometers knows where we are.", 'teo_ridge_sky', '', 'worry'],
      ],
      next: 'a1b_view',
    },
    a1b_stand: {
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
      next: 'a1b_view',
    },
    a1b_back: {
      amb: 'wind_high',
      shot: 'jaguar',
      lines: [
        ['ROSA', "Backwards. Slowly. Don't look her in the eye.", 'rosa_jaguar', '', 'calm'],
        ['GRANT', "I'm looking at the sky. Is that all right?", 'grant_ridge', '', 'afraid'],
        ['TEO', "Then watch your feet. | That's the edge.", 'teo_ridge', '', 'worry'],
      ],
      next: 'a1b_view',
    },
    a1b_view: {
      amb: 'wind_high',
      shot: 'ridge_view',
      lines: [
        ['ROSA', "You see that smoke? That's the Gull.", 'ridge_view', '', 'sad'],
        ['TEO', 'And that hole over there is the mine. | It was a hill when I was little.', 'teo_ridge_sky', '', 'sad'],
        (s) => s.f.overMine && ['ROSA', 'We went right over it. They saw us come down.', 'ridge_view', '', 'worry'],
        ['ROSA', "Trucks. Three of them. They're going to the wreck.", 'ridge_trucks', 'engines_far', 'worry'],
        ['ROSA', "Sam's at the wreck.", 'rosa_ridge', '', 'shock'],
        ['TEO', 'We can still get to him first. Rosa. | Please.', 'teo_ridge', '', 'worry'],
        ['GRANT', "It's me they're looking for. | I'm sorry. I should have said that before.", 'grant_ridge', '', 'sad'],
      ],
      choice: {
        ask: 'The trucks are heading for Sam. Do you go back?',
        options: [
          { t: "Keep going. The box can't wait.", note: 'The trucks will get there first.', after: 'You stood on the ridge, watched the trucks turn toward Sam, and kept walking.', to: 'a1b1_on' },
          { t: 'Go back. Now.', note: 'Teo is already running.', after: 'You ran back down the ridge for Sam, and beat the trucks by minutes.', to: 'a1b2_back' },
        ],
      },
    },
  },

  // ---------- keep going ----------
  a1b1: {
    a1b1_on: {
      amb: 'wind_high',
      shot: 'ridge_trucks',
      lines: [
        ['TEO', "I'm not going to forgive this. I want you to know that now.", 'teo_ridge', '', 'angry'],
        ['ROSA', 'I know.', 'rosa_ridge', '', 'sad'],
      ],
      next: 'a1b1_radio',
    },
    a1b1_radio: {
      card: { title: 'What the Radio Says', when: 'Day 2, 11:00 in the morning', where: 'The ridge, going south', goal: 'Reach Itai on foot', cost: 5 },
      amb: 'wind_high',
      shot: 'ridge_climb',
      lines: [
        ['SAM@', 'Gull, this is the doctor. Is anybody there? | I have been reading the back of a cracker packet for an hour.', 'ridge_radio', 'radio', 'warm'],
        ['ROSA', "We're here, Sam. There are three trucks coming your way.", 'rosa_radio_ridge', '', 'sad'],
        ['SAM@', 'Yes. I can hear them. They are not very quiet.', 'ridge_radio', '', 'calm'],
        ['SAM@', "Have you got something to write on? Then write. We don't have long.", 'ridge_radio', '', 'stern'],
        ['TEO', "I've got the map. | Go on, Doctor.", 'teo_ridge', 'paper', 'sad'],
        ['SAM@', 'Under ten years old, half a dose. Everybody else, a whole one. In the arm.', 'ridge_radio', '', 'stern'],
        ['SAM@', "Davi will cry. Lucia will tell you she isn't scared. Nico will hide under the school. | He always hides under the school.", 'notebook', '', 'warm'],
        ['SAM@', 'Old Tomé will say he has had it already. He has not. Look him in the eye.', 'notebook', '', 'stern'],
        (s) =>
          s.f.motherFirst
            ? ['SAM@', "And Teo's mother goes first. I was angry about that, Rosa. | I am not angry now.", 'ridge_radio', '', 'warm']
            : ['SAM@', "And Teo's mother is the first adult. I said I would go to her house myself. | You will have to go for me, Teo.", 'ridge_radio', '', 'sad'],
        ['TEO', "I've got it. I've got all of it.", 'teo_ridge', '', 'sad'],
        ['SAM@', 'There are men at the plane now. | They have a dog. It looks thirsty.', 'ridge_radio', 'dogs_far', 'calm'],
      ],
      choice: {
        ask: "Sam is waiting. Vargas's men can hear a radio too.",
        options: [
          { t: 'Answer him.', fx: (s) => (s.f.answered = true), note: 'Rosa presses the button.', after: 'You answered Sam, and he knew that somebody was there.', to: 'a1b1_answer' },
          { t: 'Stay quiet.', note: 'Rosa takes her thumb off the button.', after: 'You let Sam talk, and nobody answered him.', to: 'a1b1_quiet' },
        ],
      },
    },
    a1b1_answer: {
      amb: 'wind_high',
      shot: 'rosa_radio_ridge',
      lines: [
        ['ROSA', "We're still here, Sam.", 'rosa_radio_ridge', 'radio', 'sad'],
        ['SAM@', "Good. That's good. | Don't tell me where.", 'ridge_radio', '', 'warm'],
        ['SAM@', 'I had a daughter. Adaeze. She had this same fever, and there was medicine two hours away. | Nobody had a truck.', 'ridge_radio', '', 'sad'],
        ['SAM@', 'You are the truck, Rosa. So go.', 'ridge_radio', '', 'stern'],
        ['BRITO@', 'Good afternoon, Captain Vega. | You left somebody behind.', 'ridge_radio', 'static', 'calm'],
      ],
      next: 'a1b1_off',
    },
    a1b1_quiet: {
      amb: 'wind_high',
      shot: 'ridge_radio',
      lines: [
        ['SAM@', "You're not answering. Good. | That's right. Don't answer.", 'ridge_radio', '', 'warm'],
        ['SAM@', 'I had a daughter. Adaeze. She had this same fever, and there was medicine two hours away. | Nobody had a truck.', 'ridge_radio', '', 'sad'],
        ['SAM@', 'You are the truck, Rosa. So go.', 'ridge_radio', '', 'stern'],
        ['BRITO@', 'Who are you talking to, Doctor?', 'ridge_radio', 'static', 'calm'],
        ['SAM@', 'Nobody. It is a habit. | I live alone.', 'ridge_radio', '', 'calm'],
      ],
      next: 'a1b1_off',
    },
    a1b1_off: {
      amb: 'wind_high',
      shot: 'ridge_radio',
      lines: [
        ['TEO', 'Doctor? | Doctor!', 'teo_ridge', 'shot', 'afraid'],
        ['ROSA', "Turn it off, Teo. | Please turn it off.", 'rosa_ridge', 'radio_off', 'sad'],
      ],
      next: 'a1b1_night',
    },
    a1b1_night: {
      amb: 'night_quiet',
      shot: 'night_shelter',
      lines: [
        ['GRANT', "He won't eat. I gave him half my crackers, and he gave them back.", 'grant_shelter', '', 'worry'],
        ['TEO', "They're his crackers. | You're eating the doctor's crackers.", 'teo_shelter', '', 'angry'],
        ['GRANT', 'That was Brito, on the radio. He was there because of me.', 'grant_shelter', '', 'sad'],
        ['ROSA', 'No. He was there because of me. I picked.', 'rosa_shelter', '', 'sad'],
        ['TEO', 'Under ten, half a dose. Nico hides under the school. | I know it by heart now.', 'teo_shelter', '', 'sad'],
        ['ROSA', 'Say it again.', 'rosa_shelter', '', 'tired'],
      ],
      next: 'a1b1_ferry',
    },
    a1b1_ferry: {
      amb: 'river_flood',
      shot: 'flood_dawn',
      lines: [
        ['TEO', "That's it. That's home, over there. | That's the ferry.", 'flood_dawn', '', 'tired'],
        ['GRANT', "That's a rope. That's a rope, and a table.", 'grant_bank', '', 'shock'],
        ['ROSA', 'The box goes in the middle. Everybody takes the rope.', 'raft_wide', 'rope', 'stern'],
        ['TEO', "The whole river's pushing on it. Don't let go! Pull!", 'raft_wide', 'wave', 'afraid'],
      ],
      action: {
        kind: 'pull',
        label: 'Pull!',
        shot: 'raft_wide',
        ms: 5500,
        stakes: ['The rope tears your hands', 'You get across'],
        need: 0.55,
        ok: 'a1b1_itai',
        fail: 'a1b1_itai',
        failFx: (s) => (s.f.hands = true),
        okNote: 'Mud. Real mud. You are across.',
        failNote: 'You get across. The rope takes the skin off your hands.',
        after: (s) => (s.f.hands ? 'You pulled yourselves across the flood, and it took the skin off your hands.' : 'You pulled yourselves across the flood on a rope and a table.'),
      },
    },
    a1b1_itai: {
      card: { title: 'Itai', when: 'Day 3, 5:40 in the evening', where: 'A village on the river', goal: 'Do it the way he said', cost: 30 },
      amb: 'village_evening',
      shot: 'itai_landed',
      lines: [
        ['ROSA', "Four degrees. | It's still four degrees!", 'cooler_itai', 'latch', 'shock'],
        ['ANA', 'Teo! | Where is the doctor?', 'ana_close', '', 'worry'],
        ['TEO', "He couldn't come, Mama. He told me what to do.", 'teo_ana', '', 'sad'],
        ['TEO', 'Under ten, half a dose. Everybody else, a whole one. In the arm. | Davi. He said you would cry.', 'clinic_line', 'paper', 'stern'],
        ['ANA', 'Nico! Come out from under the school!', 'clinic_line', '', 'stern'],
        (s) => (s.f.hands ? ['GRANT', "Give me that. Your hands are bleeding on everything. | I'll hold the tray.", 'clinic_grant', '', 'worry'] : ['GRANT', 'Is it all right if I count them? | I am good at counting them.', 'clinic_grant', '', 'worry']),
        (s) => (s.f.motherFirst ? ['TEO', "You're first, Mama. He said it himself, at the end.", 'teo_ana', '', 'sad'] : ['TEO', 'He was going to come to your house himself. | So I came.', 'teo_ana', '', 'sad']),
        ['ANA', 'Rosa. Where is he?', 'ana_close', '', 'stern'],
        ['ROSA', 'I left him. | He asked me to, and I did it.', 'rosa_itai', '', 'sad'],
        ['ANA', 'Then sit down and eat. You can tell me the rest when you can say it.', 'ana_close', '', 'sad'],
      ],
      next: 'end_7',
    },
    end_7: {
      amb: 'airstrip',
      shot: 'strip_two',
      here: 'ROSA TEO',
      lines: [
        ['TEO', 'They want to put his name on the clinic.', 'strip_teo', '', 'calm'],
        ['ROSA', "He'd hate that.", 'strip_rosa', '', 'warm'],
        ['TEO', "That's what I told them. | So they're using his daughter's.", 'strip_teo', '', 'warm'],
      ],
      end: {
        n: 7,
        title: 'The Truck',
        text: (s) =>
          `Every dose reached Itai, and every name on the back of the map has a line through it. There is always a truck outside Adaeze House with the keys in it, for anybody who needs it. Teo talks to Rosa again now. ${s.f.answered ? 'He asked her once what it was like to press that button, and she told him.' : 'He has never asked her why she did not press the button.'}`,
        fates: () => ({
          ROSA: 'Still flying. She answers every call.',
          TEO: 'Gives the injections in Itai. Always in the arm.',
          SAM: "Killed at the wreck by Vargas's men.",
          GRANT: 'Told a court everything, and changed his name.',
          VARGAS: 'In prison. The court began with the doctor.',
        }),
      },
    },
  },

  // ---------- go back ----------
  a1b2: {
    a1b2_back: {
      card: { title: 'Back to the Wreck', when: 'Day 2, a little after noon', where: 'Under the kapok tree', goal: 'Get Sam out', cost: 6 },
      here: 'ROSA TEO SAM GRANT',
      amb: 'jungle_day',
      shot: 'sam_rescue',
      lines: [
        ['SAM', "You're going the wrong way. The river is behind you.", 'sam_rescue', '', 'shock'],
        ['ROSA', 'Get up. There are three trucks coming.', 'sam_rescue', '', 'stern'],
        ['SAM', 'I had it all planned. I was going to be very brave. | Thank you.', 'sam_rescue_close', '', 'warm'],
        ['TEO', "Don't thank us. My mother would've killed me.", 'teo_rescue', '', 'warm'],
        ['GRANT', 'Engines. They turned off. | They are walking.', 'grant_rescue', '', 'afraid'],
        ['ROSA', "I need both hands for Sam. The box...", 'sam_rescue', '', 'worry'],
      ],
      choice: {
        ask: 'Who carries the box?',
        options: [
          { t: 'Teo.', fx: (s) => (s.f.teoBox = true), note: "He has had it since the airstrip. He puts it on his back.", after: 'You gave Teo the box to carry.', to: 'a1b2_teo' },
          { t: 'Rosa. Teo helps Sam.', note: 'It is heavier than she remembers.', after: 'You took the box yourself, and Teo carried Sam.', to: 'a1b2_rosa' },
        ],
      },
    },
    a1b2_teo: {
      amb: 'jungle_day',
      shot: 'sam_rescue',
      lines: [
        ['TEO', "I've got it. I've had it since the airstrip.", 'teo_rescue', 'grab', 'stern'],
        ['ROSA', 'Then stay close to me.', 'sam_rescue', '', 'worry'],
      ],
      next: 'a1b2_ferns',
    },
    a1b2_rosa: {
      amb: 'jungle_day',
      shot: 'sam_rescue',
      lines: [
        ['ROSA', "Take the doctor, Teo. I've got the box.", 'sam_rescue', 'grab', 'stern'],
        ['SAM', "I'm heavier than the box. I would like that to be noticed.", 'sam_rescue_close', '', 'sly'],
      ],
      next: 'a1b2_ferns',
    },
    a1b2_ferns: {
      amb: 'jungle_day',
      shot: 'wreck_hide',
      lines: [
        ['ROSA', 'Too late. Get down! Down, under the leaves!', 'wreck_hide', '', 'afraid'],
        ['BRITO', 'The belts are cut. | Dead people do not cut their belts.', 'brito_wreck', 'steps', 'calm'],
        (s) => s.f.medkit && ['BRITO', 'Bandages. So one of them is hurt, and one of them is careful.', 'brito_wreck', '', 'sly'],
        ['BRITO', 'And somebody has been eating crackers.', 'brito_wreck', '', 'sly'],
        ['SAM~', 'I should have eaten all of them.', 'sam_hide', '', 'afraid'],
        (s) =>
          s.f.teoBox
            ? ['TEO~', "The box is on my chest. If I breathe, it goes up and down. | So I'm not breathing.", 'teo_hide', '', 'afraid']
            : ['TEO~', "Rosa's put the box down. The white shows. | I can pull it under me. Slowly.", 'teo_hide', '', 'afraid'],
      ],
      action: {
        kind: 'still',
        label: "Don't move",
        shot: 'wreck_hide',
        ms: 6000,
        stakes: ['He sees you', 'He walks past'],
        need: 0.6,
        ok: 'a1b2y_past',
        fail: 'a1b2n_shot',
        okNote: 'His boots stop. Then they go on.',
        failNote: 'A fern moves.',
        after: (s) => (s.f.teoShot ? 'A fern moved, and Brito fired into it.' : 'You lay in the ferns, a few steps from Brito, and nobody breathed.'),
      },
    },
  },
  a1b2y: {
    a1b2y_past: {
      amb: 'jungle_day',
      shot: 'brito_wreck',
      lines: [
        ['BRITO', 'Nobody. Burn it. | They will be walking toward the river, and so will we.', 'brito_wreck', 'fire_start', 'calm'],
        ['TEO', 'He stood on my hand. | He stood on my hand the whole time.', 'teo_hide', '', 'shock'],
        ['SAM', "You didn't make a sound.", 'sam_hide', '', 'warm'],
        ['TEO', "I'm making it now. | Ow.", 'teo_hide', '', 'tired'],
        ['ROSA', "They've got the river. So we go the other way, all the way round.", 'wreck_hide', '', 'stern'],
        ['SAM', 'That is a whole day, Rosa.', 'sam_hide', '', 'worry'],
      ],
      next: 'a1b2y_camp',
    },
    a1b2y_camp: {
      card: { title: 'The Long Way Round', when: 'Day 2, 9:00 at night', where: 'Somewhere in the green', goal: 'Reach Itai before the box is warm', cost: 9 },
      amb: 'night_rain',
      shot: 'night_shelter',
      lines: [
        ['ROSA', 'Backs to the tree. Everybody close.', 'night_shelter', 'rain_start', 'stern'],
        ['GRANT', 'Is that somebody knocking? | No. Those are my teeth.', 'grant_shelter', '', 'worry'],
        ['ROSA', "Somebody wants you badly enough to search a whole forest. Sit down, and start talking.", 'rosa_shelter', '', 'stern'],
        ['GRANT', "I keep the books for Aurelio Vargas. I've done it for six years.", 'grant_shelter', '', 'sad'],
        ['GRANT', "Who he pays, and how much. Judges. The harbor. The police. It's all in there.", 'ledger_closeup', '', 'worry'],
        ['ROSA', 'Six years. Why run now?', 'rosa_shelter', '', 'stern'],
        ['GRANT', 'Last week a man asked for his wages. Brito walked him down to the water. | And Brito walked back.', 'two_walk', '', 'afraid'],
        ['GRANT', 'Vargas finished his coffee, and he asked me for the monthly total. | So I gave it to him.', 'grant_shelter', '', 'sad'],
        ['TEO', 'And you nearly gave him the doctor.', 'teo_shelter', '', 'angry'],
        ['GRANT', "I'll carry him tomorrow. All day. | I know it doesn't add up. I'll carry him anyway.", 'grant_shelter', '', 'sad'],
      ],
      choice: {
        ask: 'Teo wants to leave Grant here. What does Rosa say?',
        options: [
          { t: 'He walks with us. He carries Sam.', fx: (s) => (s.f.keptGrant = true), note: 'Grant carries Sam until he cannot stand.', after: 'You kept Grant with you, and he carried Sam.', to: 'a1b2y_kept' },
          { t: 'He walks last. Nobody waits for him.', note: 'He does not complain. That is new.', after: 'You made Grant walk last, and nobody waited for him.', to: 'a1b2y_last' },
        ],
      },
    },
    a1b2y_kept: {
      amb: 'night_rain',
      shot: 'night_shelter',
      lines: [
        ['ROSA', 'He walks with us, and he carries Sam. That is what it costs.', 'rosa_shelter', '', 'stern'],
        ['GRANT', "That's more than fair.", 'grant_shelter', '', 'warm'],
        ['TEO', "You're going to get us killed for a man who counts things.", 'teo_shelter', '', 'angry'],
      ],
      next: 'a1b2y_itai',
    },
    a1b2y_last: {
      amb: 'night_rain',
      shot: 'night_shelter',
      lines: [
        ['ROSA', "You walk last. If you fall, you get up by yourself.", 'rosa_shelter', '', 'stern'],
        ['GRANT', "I understand. | I'd have put it the same way.", 'grant_shelter', '', 'sad'],
        ['SAM', 'Is this who we are now?', 'sam_shelter', '', 'sad'],
      ],
      next: 'a1b2y_itai',
    },
    a1b2y_itai: {
      card: { title: 'Itai', when: 'Day 4, 1:00 in the morning', where: 'A village on the river', goal: 'Save who you can', cost: 28 },
      amb: 'village_night',
      shot: 'itai_landed+night',
      lines: [
        ['SAM', 'Nine degrees. How long has it been at nine degrees?', 'cooler_late', 'latch', 'worry'],
        ['SAM', "Some of these will still work. | There won't be enough.", 'sam_itai+night', '', 'sad'],
        ['TEO', "Mama. | I'm sorry. We were too slow.", 'teo_ana+night', '', 'sad'],
        (s) =>
          s.f.motherFirst
            ? [
                ['ROSA', 'The first one is hers. I promised him on the runway.', 'rosa_itai+night', '', 'stern'],
                ['SAM', 'Then some child goes without. I want you to know that, Rosa.', 'sam_itai+night', '', 'sad'],
              ]
            : [
                ['ROSA', 'Children first. We agreed.', 'rosa_itai+night', '', 'sad'],
                ['TEO', 'I know we did. | I know.', 'teo_ana+night', '', 'sad'],
              ],
        ['SAM', 'Forty good ones. | There are sixty people in this line.', 'clinic_doc+night', '', 'sad'],
        ['ANA', "They're asking who the man in the suit is. They say you stopped for him.", 'ana_close+night', '', 'stern'],
        ['ROSA', 'We stopped for the doctor.', 'rosa_itai+night', '', 'angry'],
        ['GRANT', "No. They're right. | Add it up. They're right.", 'grant_itai+night', '', 'sad'],
      ],
      next: 'a1b2y_gone',
    },
    a1b2y_gone: {
      amb: 'village_night',
      shot: 'empty_hammock',
      here: 'ROSA TEO SAM',
      lines: [
        ['ROSA', "Where's Grant? | His hammock's empty.", 'empty_hammock', '', 'worry'],
        ['TEO', "There's a canoe gone. | And the book's gone with it.", 'empty_hammock', '', 'angry'],
      ],
      next: 'end_11',
    },
    end_11: {
      amb: 'airstrip',
      shot: 'strip_two',
      here: 'ROSA TEO',
      lines: [
        ['ROSA', 'That man at the gate. In the light suit.', 'strip_rosa', '', 'shock'],
        ['TEO', "It's not him. | It's never him.", 'strip_teo', '', 'tired'],
      ],
      end: {
        n: 11,
        title: 'The Man in the Light Suit',
        text: (s) =>
          `Sam is alive because you went back for him, and he saved forty people that night. Some in Itai still say that you slowed down for a liar. ${s.f.keptGrant ? 'The liar carried a doctor through the jungle, and was gone before anybody could thank him, or hit him.' : 'The liar was gone before anybody could ask him.'} Rosa still turns round for light-colored suits.`,
        fates: () => ({
          ROSA: 'Still flying. Still broke.',
          TEO: 'Home, with two broken fingers and a very good story.',
          SAM: 'Back at work, on one leg and a stick.',
          GRANT: 'Gone. Nobody has heard from him.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },
  a1b2n: {
    a1b2n_shot: {
      amb: 'jungle_day',
      shot: 'brito_wreck',
      fx: (s) => ((s.f.teoShot = true), (s.f.coolerLost = true)),
      lines: [
        ['BRITO', 'There. In the ferns!', 'brito_wreck', 'shot', 'angry'],
        ['GRANT', "Stop! Stop, it's me! It's me you want! | I'm here. I'm standing up.", 'grant_up_ferns', '', 'afraid'],
        ['BRITO', 'And the book?', 'brito_wreck', '', 'calm'],
        ['GRANT', "It's here. Take it. Take me. | There's only a boy in there. Please.", 'grant_up_ferns', '', 'afraid'],
        ['BRITO', 'Señor Vargas said the accountant. | He did not say the others. Walk.', 'brito_wreck', '', 'calm'],
      ],
      next: 'a1b2n_teo',
    },
    a1b2n_teo: {
      amb: 'after',
      shot: 'teo_last',
      here: 'ROSA TEO SAM',
      lines: [
        ['TEO', "It's all right. It hit the box. | Feel. The cold's coming out.", 'teo_last', '', 'tired'],
        ['ROSA', "Teo. | Teo, that's not from the box.", 'teo_last', '', 'afraid'],
        ['SAM', 'Put your hand there. Press. Harder than that.', 'sam_last', '', 'stern'],
        ['TEO', 'It went through the box first. So it was only half a bullet. | Right, Doctor?', 'teo_last_close', '', 'sly'],
        ['SAM', "That's right. | Only half.", 'sam_last', '', 'sad'],
        ['TEO', 'Tell her I carried it. | I carried it most of the way.', 'teo_last_close', '', 'tired'],
        ['ROSA', "I'll tell her. Look at me. Not down. | Teo. Not down.", 'rosa_last', '', 'sad'],
      ],
      next: 'a1b2n_itai',
    },
    a1b2n_itai: {
      card: { title: 'Itai', when: 'Day 4, before dawn', where: 'A village on the river', goal: 'Tell his mother', cost: 37 },
      here: 'ROSA SAM',
      amb: 'village_night',
      shot: 'ana_waits+night',
      lines: [
        ['ROSA', "That's his mother, by the water. | She's counting us.", 'ana_waits+night', '', 'sad'],
        ['ANA', "Where's my son?", 'ana_close+night', '', 'worry'],
        ['ROSA', 'We lost him, Ana. | And we lost the medicine.', 'rosa_itai+night', '', 'sad'],
        ['ANA', 'Who was with him?', 'ana_close+night', '', 'sad'],
        ['ROSA', 'I was.', 'rosa_itai+night', '', 'sad'],
        ['SAM', "He made a joke, Ana. At the end. | It wasn't even a bad one.", 'sam_itai+night', '', 'sad'],
      ],
      next: 'end_6',
    },
    end_6: {
      amb: 'village_day',
      shot: 'itai_dawn_two',
      here: 'ROSA',
      lines: [
        ['ROSA', "I haven't got anything to give you.", 'rosa_dawn', '', 'sad'],
        ['ANA', 'No. | Come and sit with me anyway.', 'itai_dawn_two', '', 'sad'],
      ],
      end: {
        n: 6,
        title: 'Empty Hands',
        text: 'One bullet went through the medicine, and through the boy who was holding it. Rosa told his mother both things. They sat on the landing until it was light, and neither of them said anything else. Sam stayed in Itai. There was nothing he could give anybody, so he sat with them.',
        fates: () => ({
          ROSA: 'Stayed in Itai for a year. Then she went back to flying.',
          TEO: 'Shot in the ferns, with the box in his arms.',
          SAM: 'Alive, because you went back for him. He says so every time.',
          GRANT: 'Stood up, and was taken to Vargas. Nobody saw him again.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },

  // ---------- free Grant ----------
  a2: {
    a2_grant: {
      amb: 'canopy',
      shot: 'rosa_frees_grant',
      lines: [
        ['ROSA', 'Grant. Look at me. When I pull, you push.', 'rosa_frees_grant', 'metal', 'afraid'],
        ['GRANT', 'Is this... are we still in the plane?', 'grant_wakes', '', 'tired'],
        ['TEO', "The box went! I couldn't reach it. It just went!", 'cooler_falls', 'fall_crash', 'afraid'],
        ['SAM', "Then climb down and look at it. Don't guess. Look.", 'sam_leg', '', 'stern'],
      ],
      next: 'a2_down',
    },
    a2_down: {
      amb: 'jungle_day',
      shot: 'climb_down',
      lines: [
        ['ROSA', 'Slowly. Your good foot first, Sam.', 'climb_down', '', 'calm'],
        ['SAM', 'I have told four hundred mothers this would only hurt for a minute. I would like to apologize to them.', 'sam_lowered', '', 'sly'],
        ['SAM', "The lid is cracked. This tape will hold it, but the cold got out. We've lost eight hours.", 'cooler_cracked', 'tape', 'sad'],
        ['GRANT', 'You had one hand free. You could have reached the box. | You took my hand.', 'grant_ground', '', 'shock'],
        ['ROSA', "Don't make me think about it.", 'rosa_sits_roots', '', 'tired'],
        ['TEO', "Everybody's alive. You put a plane in a tree, and everybody's alive.", 'teo_sits_rosa', '', 'warm'],
        ['ROSA', 'I put a plane in a tree, Teo.', 'teo_sits_rosa', '', 'sad'],
        ['TEO', 'My uncle would tell people he did it on purpose.', 'teo_sits_rosa', '', 'sly'],
        ['SAM', "You can be sorry later, Rosa. Right now I need a straight stick, and somebody who doesn't mind screaming.", 'sam_leg_ground', '', 'stern'],
        ['TEO', 'My machete! You said it was junk.', 'item_machete', 'blade', 'warm'],
        ['TEO', "She's coming down! Run!", 'plane_falls', 'plane_crash', 'afraid'],
        ['ROSA', "Itai is sixty kilometers. There's no road. There's the river.", 'rosa_compass', '', 'stern'],
        ['SAM', "I can't walk sixty kilometers. I can't walk to that tree.", 'sam_splint', '', 'tired'],
        ['SAM', "Leave me some water. Take the box, and send somebody back. It's the right answer, and you know it.", 'sam_splint', '', 'stern'],
        ['TEO', 'Stop talking, Doctor.', 'teo_arm', '', 'angry'],
        ['GRANT', "I'll carry him. | She pulled me out. I'll carry him.", 'grant_shaken', '', 'stern'],
        ['TEO', 'Two poles, and the seat covers in the middle. My grandfather and I carried a pig like this.', 'build_stretcher', 'chop', 'warm'],
        ['SAM', 'And how did that go for the pig?', 'sam_stretcher', '', 'sly'],
        ['TEO', 'He was very comfortable. | Until we got there.', 'build_stretcher', '', 'sly'],
      ],
      fx: (s) => (s.f.stretcher = true),
      next: 'a2_road',
    },
    a2_road: {
      card: { title: 'The Logging Road', when: 'Day 2, 6:00 in the morning', where: 'The jungle, west of the Serpa', goal: 'Reach the river', cost: 19 },
      amb: 'jungle_day',
      shot: 'morning',
      lines: [
        ['ROSA', 'Show me where we are.', 'rosa_morning', '', 'stern'],
        ['TEO', "Here. The river's east of us, and it runs all the way down to Itai. There are three ways to get there.", 'map', 'paper', 'calm'],
        ['GRANT', "There's an old logging road. It goes straight to the river.", 'grant_map_forest', '', 'calm'],
        ['TEO', "That's Vargas's road. His mine, his trucks, his men.", 'teo_morning', '', 'stern'],
        ['ROSA', 'How do you know about a road, Grant?', 'rosa_morning', '', 'stern'],
        ['GRANT', 'It was on the map.', 'grant_map_forest', '', 'worry'],
        ['ROSA~', "There's no road on this map.", 'map', '', 'worry'],
        ['SAM', "Four people, one box, and one leg. I vote for flat.", 'sam_morning', '', 'sly'],
        ['GRANT', "Two hours, maybe less. It's flat the whole way.", 'logging_road', '', 'warm'],
        ['TEO', "That's Paulo's truck.", 'burned_truck', '', 'shock'],
        ['TEO', 'He drove up here in May, to ask them to stop killing the fish. | We kept his dinner warm for a week.', 'teo_road', '', 'sad'],
        ['ROSA', 'I can hear an engine. Off the road. Get down!', 'rosa_road', 'truck', 'afraid'],
        ['ROSA', 'Stay down. Count to twenty.', 'hide_ferns', '', 'worry'],
        ['GRANT', "That was Brito. He only sends Brito when he's finished talking.", 'grant_ferns', '', 'afraid'],
        ['TEO', 'You know his name.', 'teo_ferns', '', 'stern'],
      ],
      next: 'a2_truth',
    },
    a2_truth: {
      amb: 'stream',
      shot: 'rest_stream',
      lines: [
        ['TEO', "Don't drink that. Look at the color.", 'orange_stream', '', 'stern'],
        (s) =>
          s.f.overMine
            ? ['ROSA', "It's the same orange. We saw it from the air.", 'rosa_stream', '', 'angry']
            : ['ROSA', "I've flown over this for nine years. I thought it was mud.", 'rosa_stream', '', 'shock'],
        ['SAM', "It's mercury, from the mine. One cup won't kill you. | Itai has had ten years of cups.", 'sam_stream', '', 'angry'],
        ['ROSA', 'Somebody wants you badly enough to search a whole forest. Sit down, and start talking.', 'rest_stream', '', 'stern'],
        ['GRANT', "I'm not a geologist.", 'grant_confess', '', 'sad'],
        ['TEO', 'No. Really?', 'teo_confess', '', 'sly'],
        ['GRANT', "I keep the books for Aurelio Vargas. I've done it for six years.", 'grant_confess', '', 'sad'],
        ['GRANT', "Who he pays, and how much. Judges. The harbor. The police. It's all in there.", 'ledger_closeup', '', 'worry'],
        ['GRANT', "He tells people there's work. Then he charges them for the bed, and the food, and the boots. They never finish paying.", 'grant_confess', '', 'sad'],
        ['ROSA', 'And the money in the case?', 'rosa_confront', '', 'stern'],
        ['GRANT', "It's his. I took it. | I'm not going to tell you I'm a good man.", 'grant_confess', '', 'sad'],
        ['TEO', 'The river. Was that in your book too?', 'teo_confess', '', 'angry'],
        ['GRANT', 'Sixty liters of mercury a month. | I wrote it down as cleaning supplies.', 'grant_confess', '', 'sad'],
        ['TEO', 'My mother washes her face in your cleaning supplies.', 'teo_confess', '', 'angry'],
        ['ROSA', 'Six years. Why run now?', 'rosa_confront', '', 'stern'],
        ['GRANT', 'Last week a man asked for his wages. Brito walked him down to the water. | And Brito walked back.', 'two_walk', '', 'afraid'],
        ['GRANT', 'Vargas finished his coffee, and he asked me for the monthly total. | So I gave it to him.', 'grant_confess', '', 'sad'],
        ['GRANT', "If that book gets to the right people, he's finished. If he gets it back, we are.", 'grant_confess', '', 'worry'],
      ],
      choice: {
        ask: 'Who carries the ledger from now on?',
        options: [
          { t: 'Grant. It is his to carry.', fx: (s) => (s.f.grantBook = true), note: 'Grant keeps the book. Teo keeps his distance.', after: 'You heard what Grant had done, and let him carry the book anyway.', to: 'a2_protect' },
          { t: 'Rosa.', note: 'You have the book. Grant has nothing to bargain with.', after: 'You took the ledger from Grant, and carried it yourself.', to: 'a2_hold' },
        ],
      },
    },
    a2_protect: {
      amb: 'stream',
      shot: 'rest_stream',
      lines: [
        ['ROSA', 'You walk with us, and you carry your own book. The next lie is the last one.', 'rosa_confront', '', 'stern'],
        ['GRANT', "That's more than fair.", 'grant_confess', '', 'warm'],
        ['TEO', "You're going to get us killed for a man who counts things.", 'teo_confess', '', 'angry'],
      ],
      next: 'a2_night',
    },
    a2_hold: {
      amb: 'stream',
      shot: 'rest_stream',
      lines: [
        ['ROSA', 'Give me the book.', 'rosa_confront', '', 'stern'],
        ['GRANT', 'That book is the only reason anybody would keep me alive.', 'grant_confess', '', 'afraid'],
        ['ROSA', 'Then stay close to me.', 'rosa_confront', '', 'calm'],
      ],
      next: 'a2_night',
    },
    a2_night: {
      card: { title: 'Night', when: 'Day 2, 9:00 at night', where: 'One hour from the river', goal: 'Live until morning', cost: 15 },
      amb: 'night_rain',
      shot: 'night_shelter',
      lines: [
        ['TEO', "The river's coming up. I can hear it.", 'night_shelter', 'rain_start', 'worry'],
        ['ROSA', "How's the box?", 'rosa_shelter', '', 'tired'],
        ['SAM', 'Six degrees. | It was four this morning.', 'cooler_night_six', '', 'worry'],
        ['SAM', "My leg is hot, and the rest of me is cold. That's the wrong way round. I need a fire, Rosa.", 'sam_shelter', '', 'tired'],
        ['ROSA', "A fire's warm. You can also see it for five kilometers.", 'rosa_shelter', '', 'worry'],
      ],
      choice: {
        ask: 'Do you light a fire tonight?',
        options: [
          { t: 'Light it. Sam needs it.', fx: (s) => (s.f.fire = true), note: 'Warm, and easy to find.', after: 'You lit a fire for Sam, and somebody saw it.', to: 'a2_fire' },
          { t: 'No fire. Stay hidden.', fx: (s) => (s.f.cold = true), note: 'Hidden, and very cold. Sam gets worse.', after: 'You camped in the dark, and Sam shook until morning.', to: 'a2_cold' },
        ],
      },
    },
    a2_fire: {
      amb: 'campfire',
      shot: 'campfire',
      lines: [
        ['TEO', 'Wet wood, and a bit of seat rubber. I need paper. Grant, give me that map.', 'teo_fire', 'fire_start', 'calm'],
        ['GRANT', 'We need that map.', 'grant_fire', '', 'worry'],
        ['TEO', "There's no road on it. It's a bad map.", 'teo_fire', '', 'sly'],
        ['GRANT', '...Take the map.', 'grant_fire', '', 'tired'],
        ['ROSA', "Oh, that's good. | I forgot I had hands.", 'rosa_fire', '', 'warm'],
      ],
      next: 'a2_talk',
    },
    a2_cold: {
      amb: 'night_rain',
      shot: 'night_shelter',
      lines: [
        ['ROSA', 'Backs to the tree. Everybody close.', 'night_shelter', '', 'stern'],
        ['GRANT', 'Is that somebody knocking? | No. Those are my teeth.', 'grant_shelter', '', 'worry'],
        ['ROSA', 'Listen to the rain. If we can only hear rain, so can they.', 'rosa_shelter', '', 'calm'],
      ],
      next: 'a2_talk',
    },
    a2_talk: {
      amb: (s) => (s.f.fire ? 'campfire' : 'night_rain'),
      shot: 'rosa_awake',
      lines: [
        ['ROSA~', "Everybody's asleep, or pretending.", 'rosa_awake', '', 'tired'],
        ['GRANT', "I've got a daughter. Emily. She's nine, and she thinks I build bridges.", 'talk_grant_close', '', 'warm'],
        ['ROSA', 'Why bridges?', 'talk_grant', '', 'calm'],
        ['GRANT', 'She was four. She asked me what I do, and we were on one.', 'bridge', '', 'warm'],
        ['GRANT', "If I don't get out of here, the book goes to Marisol Peña. She's a reporter, in the capital.", 'talk_grant_close', '', 'worry'],
        ['GRANT', 'Not the police. Page twelve is all police.', 'talk_grant_close', '', 'stern'],
        ['ROSA', 'Marisol Peña. Not the police.', 'talk_grant', '', 'calm'],
        ['GRANT', 'And somebody should tell Emily about the bridges. | Whatever you think is best.', 'talk_grant_close', '', 'sad'],
        ['ROSA~', "The rain's stopped.", 'rosa_awake', '', 'calm'],
        ['ROSA~', 'So have the frogs.', 'dark_trees', '', 'worry'],
        ['TEO', "Rosa. | There's somebody out there.", 'teo_wakes_rosa', '', 'afraid'],
      ],
      next: 'a2_vargas',
    },
    a2_vargas: {
      amb: 'night_quiet',
      shot: 'flashlights',
      lines: [
        (s) =>
          s.f.fire
            ? ['TEO', "Lights. They're all the way round us.", 'flashlights', 'dogs', 'afraid']
            : ['TEO', "Dogs. They're not close. | They're not far.", 'flashlights', 'dogs_far', 'afraid'],
        ['VARGAS', 'Good evening, Captain Vega. I am Aurelio Vargas. I apologize for the weather.', 'vargas_intro', '', 'warm'],
        ['VARGAS', 'You have two things of mine. One of them is a book.', 'vargas_close', '', 'calm'],
        ['VARGAS', 'Send me my accountant and my book, and you may take your box to Itai. I will even lend you a boat.', 'vargas_intro', '', 'warm'],
        ['VARGAS', 'Or keep them. | It is a very big forest, Captain. It keeps things too.', 'vargas_close', '', 'calm'],
        ['ROSA', 'What happens to Grant?', 'rosa_night', '', 'stern'],
        ['VARGAS', 'He worked for me for six years. I would like to talk to him.', 'vargas_close', '', 'calm'],
        ['ROSA', 'Why would you let us go?', 'rosa_night', '', 'worry'],
        ['VARGAS', 'A dead pilot is a story. A story brings policemen I have not met. I do not want a story. I want my book.', 'vargas_close', '', 'stern'],
        ['SAM', "I believe him. | That's what frightens me.", 'sam_night', '', 'worry'],
        ['GRANT', "I'd understand, Rosa. | I'd rather not have to. But I'd understand.", 'grant_night', '', 'sad'],
        ['TEO', 'He talks like that letter from the bank.', 'teo_night', '', 'angry'],
      ],
      choice: {
        ask: 'Vargas wants Grant, and he wants the ledger.',
        options: [
          { t: 'Give him what he wants.', note: 'The lights go out, one by one.', after: 'You gave Grant and the ledger to Vargas.', to: 'a2a_hand' },
          { t: 'Refuse, and run.', note: 'He sighs. Then he waves his men forward.', after: 'You refused Vargas, and ran for the river in the dark.', to: 'a2b_run' },
        ],
      },
    },
  },

  // ---------- hand him over ----------
  a2a: {
    a2a_hand: {
      amb: 'night_quiet',
      shot: 'grant_walks',
      lines: [
        ['ROSA', "I'm sorry.", 'rosa_night', '', 'sad'],
        ['GRANT', 'No. | But you will be, I think.', 'grant_walks', '', 'sad'],
        ['VARGAS', 'Thank you, Captain. My fast boat is at the landing. Brito will drive you. | You see? It costs nothing to be polite.', 'vargas_grant', '', 'warm'],
        ['TEO', "We didn't win anything. | Did we?", 'teo_night', '', 'sad'],
      ],
      choice: {
        ask: 'Grant is standing between two men with torches.',
        options: [
          { t: 'Look back at him.', fx: (s) => (s.f.lookedBack = true), note: 'He is easy to see. The suit is so light.', after: 'You looked back at Grant.', to: 'a2a_look' },
          { t: "Don't look back.", note: 'Rosa looks at the box, all the way to the river.', after: 'You did not look back at Grant.', to: 'a2a_dont' },
        ],
      },
    },
    a2a_look: {
      amb: 'night_quiet',
      shot: 'grant_walks',
      here: 'ROSA TEO SAM',
      lines: [
        ['ROSA~', "He's folding his jacket. He's putting it down on the leaves. | He's making sure the corners are straight.", 'grant_folds', '', 'sad'],
      ],
      next: 'a2a_boat',
    },
    a2a_dont: {
      amb: 'night_quiet',
      shot: 'teo_wakes_rosa',
      here: 'ROSA TEO SAM',
      lines: [
        ['TEO', "He waved, Rosa.", 'teo_wakes_rosa', '', 'sad'],
        ['TEO', 'I thought you should know. | He waved.', 'teo_wakes_rosa', '', 'angry'],
      ],
      next: 'a2a_boat',
    },
    a2a_boat: {
      card: { title: 'Vargas Keeps His Word', when: 'Day 3, a little after midnight', where: 'The Serpa, very fast', goal: 'Get the box to Itai', cost: 3 },
      amb: 'boat_chase',
      shot: 'brito_drives',
      fx: (s) => (s.f.boat = true),
      lines: [
        ['BRITO', 'You did the sensible thing. Most people do. | It saves time.', 'brito_drives', 'motor', 'calm'],
        ['SAM', 'How long have you known him?', 'sam_brito_boat', '', 'stern'],
        ['BRITO', 'Grant? Six years. We had lunch on Fridays.', 'brito_drives_close', '', 'calm'],
        ['SAM', 'And what happens to him now?', 'sam_brito_boat', '', 'worry'],
        ['BRITO', "I don't know, Doctor. | I'm driving the boat.", 'brito_drives_close', '', 'calm'],
        ['BRITO', 'There is ice in the bow. For the medicine. Señor Vargas thought of it himself.', 'brito_drives', '', 'warm'],
      ],
      choice: {
        ask: "The box is at six degrees. There is Vargas's ice.",
        options: [
          { t: 'Take the ice.', fx: (s) => ((s.f.ice = true), (s.deg = 4), (s.hours += 4)), note: 'Four degrees again. It is very good ice.', after: "You packed the vaccine in Vargas's ice.", to: 'a2a_ice' },
          { t: 'Throw it in the river.', note: 'It makes almost no sound.', after: "You threw Vargas's ice in the river.", to: 'a2a_noice' },
        ],
      },
    },
    a2a_ice: {
      amb: 'boat_chase',
      shot: 'sam_brito_boat',
      lines: [
        ['SAM', "The children don't care whose ice it is. | I keep telling myself that.", 'sam_brito_boat', 'latch', 'sad'],
        ['ROSA', 'Teo. Hold the lid. | Teo?', 'rosa_brito_boat', '', 'worry'],
      ],
      next: 'a2a_quiet',
    },
    a2a_noice: {
      amb: 'boat_chase',
      shot: 'rosa_brito_boat',
      lines: [
        ['BRITO', 'That was only ice, Captain.', 'brito_drives_close', 'splash', 'sly'],
        ['SAM', "She's right. | I would have used it. But she's right.", 'sam_brito_boat', '', 'tired'],
        ['ROSA', 'Teo? | Say something.', 'rosa_brito_boat', '', 'worry'],
      ],
      next: 'a2a_quiet',
    },
    a2a_quiet: {
      amb: 'boat_chase',
      shot: 'teo_brito_boat',
      lines: [
        ['SAM', 'Leave him, Rosa. He has nothing to say to us tonight.', 'teo_brito_boat', '', 'sad'],
        ['ROSA~', "It's the fastest I've ever gone down this river. | I keep wanting to go slower.", 'brito_drives', '', 'sad'],
        ['SAM', 'We could turn this boat around.', 'sam_brito_boat', '', 'worry'],
        ['ROSA', 'What about Itai?', 'rosa_brito_boat', '', 'tired'],
        ['SAM', "Yes. | I know.", 'sam_brito_boat', '', 'sad'],
      ],
      next: 'a2a_itai',
    },
    a2a_itai: {
      card: { title: 'Itai', when: 'Day 3, 5:00 in the morning', where: 'A village on the river', goal: 'Do what you came for', cost: 5 },
      amb: 'village_day',
      shot: 'itai_landed',
      lines: [
        ['BRITO', 'Itai. You see, Captain? | He always keeps his word.', 'brito_beach', 'motor', 'warm'],
        (s) => (s.f.ice ? ['SAM', "Four degrees. | It's still four degrees!", 'cooler_itai', 'latch', 'shock'] : ['SAM', 'Seven degrees. It is good. | It is just good enough.', 'cooler_seven', 'latch', 'tired']),
        ['SAM', 'Children first, then the old ones, then everybody else. One line, please.', 'clinic_line', '', 'stern'],
        ['ANA', "You heard. One line. Davi, stop crying. It's smaller than a mosquito.", 'clinic_line', '', 'stern'],
        ['SAM', "There's enough. | There's enough for everybody here, and for the next village too.", 'clinic_doc', '', 'warm'],
        (s) => s.f.motherFirst && ['ROSA', 'The first one was hers, Teo. Like I promised.', 'rosa_itai', '', 'sad'],
        ['ANA', "That's Vargas's boat. | Why would that man lend you his boat?", 'ana_close', '', 'worry'],
        ['TEO', "Give me your arm, Mama. | Don't ask me. Ask her.", 'teo_ana', '', 'angry'],
      ],
      next: 'end_16',
    },
    end_16: {
      amb: 'village_day',
      shot: 'itai_day_three',
      here: 'ROSA TEO',
      lines: [
        ['ANA', "They're calling you a hero. So why won't my son look at you?", 'ana_three', '', 'worry'],
        ['TEO', 'Ask her who paid for it.', 'teo_three', '', 'angry'],
      ],
      end: {
        n: 16,
        title: 'Thirty Pieces',
        text: (s) =>
          `Every child in Itai got a dose. Vargas kept his word. Men like him always keep the promises that cost them nothing. They found Grant in the river a week later. Nobody came to claim him. ${s.f.lookedBack ? 'Rosa went back for the jacket. It was where he had left it, and the corners were still straight.' : 'Rosa still says that she did not see him wave. Nobody has ever asked her.'}`,
        fates: () => ({
          ROSA: "Paid the bank with Grant's money.",
          TEO: 'Home, with his mother. He does not fly any more.',
          SAM: 'Back at work. He buys his own ice.',
          GRANT: 'Given to Vargas. Found a week later.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },

  // ---------- refuse, and run ----------
  a2b: {
    a2b_run: {
      amb: 'night_chase',
      shot: 'night_run',
      lines: [
        ['ROSA', 'Get the box. Go, go!', 'night_run', 'shots', 'afraid'],
        ['GRANT', "You said no. | You actually said no to him!", 'grant_run', '', 'shock'],
        ['TEO', 'Talk later! Run now!', 'night_run', 'dogs', 'afraid'],
      ],
      action: {
        kind: 'dodge',
        label: 'Run!',
        ms: 7600,
        stakes: ['You lose each other', 'You all reach the river'],
        need: 0.5,
        ok: 'a2b1_hide',
        fail: 'a2b2_lost',
        okNote: 'The torches go the wrong way.',
        failNote: 'It is too dark. Somebody turns left, and somebody turns right.',
        after: (s) => (s.f.scattered ? 'You lost each other in the dark.' : 'You outran Vargas in the dark, all four of you.'),
      },
    },
  },
  a2b1: {
    a2b1_hide: {
      amb: 'night_quiet',
      shot: 'night_hide',
      lines: [
        ['ROSA', 'Down. Under the roots. Not a sound.', 'night_hide', '', 'afraid'],
        ['TEO', "They've gone past. They're going down to the landing.", 'teo_hide_night', '', 'worry'],
        ['SAM', 'I fell on the box. | I fell on it twice.', 'sam_hide_night', '', 'worry'],
      ],
      next: 'a2b1_river',
    },
    a2b1_river: {
      card: { title: 'Warm', when: 'Day 3, 5:30 in the morning', where: 'The Serpa, in flood', goal: 'Get the box to Itai', cost: 8 },
      amb: 'landing',
      shot: 'mine_landing',
      fx: (s) => (s.f.boat = true),
      lines: [
        ['ROSA', "Keep down. That's it.", 'mine_landing', '', 'stern'],
        ['ROSA', "Two boats at the end. One guard, and he's asleep.", 'mine_landing', '', 'calm'],
        ['ROSA', "Let the current take us. Don't even breathe.", 'slip_past', 'water_lap', 'afraid'],
        ['GRANT', 'Did we just steal his boat? | We stole his boat.', 'grant_boat_calm', '', 'shock'],
        ['TEO', "Check the box, Doctor. We're nearly home.", 'teo_boat', '', 'warm'],
        ['SAM', "Nineteen degrees. | It's just water now. It's just very expensive water.", 'cooler_warm', 'latch', 'sad'],
        ['TEO', "Close it. Close it, and look again.", 'teo_boat', '', 'afraid'],
        ['SAM', 'I looked three times, Teo.', 'sam_boat', '', 'sad'],
        ['ROSA~', "Three days. There's nothing left to deliver. | And he's still going to come after us.", 'rosa_boat', '', 'sad'],
      ],
      choice: {
        ask: 'Grant is at the motor. He has not heard. Do you tell him?',
        options: [
          { t: 'Tell him.', fx: (s) => (s.f.toldGrant = true), note: 'He turns the motor down, to hear it again.', after: 'You told Grant that the medicine was gone.', to: 'a2b1_tell' },
          { t: 'Say nothing.', note: 'He is smiling at the river.', after: 'You did not tell Grant that the medicine was gone. He worked it out.', to: 'a2b1_hush' },
        ],
      },
    },
    a2b1_tell: {
      amb: 'river_flood',
      shot: 'grant_boat_calm',
      fx: (s) => ((s.hours = 0), (s.f.coolerLost = 'warm')),
      lines: [
        ['ROSA', "It's warm, Grant. It's no good. | We've lost it.", 'rosa_boat', '', 'sad'],
        ['GRANT', 'You had one hand free. | You took mine.', 'grant_boat_calm', '', 'shock'],
        ['ROSA', "I'd do it again. I think.", 'rosa_boat', '', 'tired'],
      ],
      next: 'a2b1_him',
    },
    a2b1_hush: {
      amb: 'river_flood',
      shot: 'grant_boat_calm',
      fx: (s) => ((s.hours = 0), (s.f.coolerLost = 'warm')),
      lines: [
        ['GRANT', 'Six years up here. I never once looked at the river.', 'grant_boat_calm', '', 'sad'],
        ['GRANT', "Nobody's looking at the box. | You always look at the box.", 'grant_boat_calm', '', 'worry'],
        ['SAM', 'He saw my face, Rosa.', 'sam_boat', '', 'sad'],
      ],
      next: 'a2b1_him',
    },
    a2b1_him: {
      amb: 'boat_chase',
      shot: 'vargas_boat',
      lines: [
        ['TEO', "There's a motor behind us. | It's him.", 'vargas_boat', 'motor', 'afraid'],
        ['VARGAS', 'I did ask you nicely, Captain.', 'vargas_bow', '', 'stern'],
        ['ROSA', "He's faster than we are.", 'rosa_boat', '', 'afraid'],
        ['TEO', "He's got a rifle. He's aiming at the box!", 'vargas_rifle', 'shot', 'afraid'],
        ['ROSA', 'Let him. | He can have the box.', 'rosa_boat', '', 'angry'],
        ['GRANT', "He doesn't know it's empty. | He doesn't know there's nothing left to take.", 'grant_boat_calm', '', 'calm'],
      ],
      choice: {
        ask: 'Vargas is catching up.',
        options: [
          { t: 'Let Grant go to him.', note: 'He is already standing up.', after: 'Grant stood up in the boat, and you let him.', to: 'a2b1a_stand' },
          { t: 'Turn round, and ram him.', note: 'He does not believe it until too late.', after: "You turned round and rammed Vargas's boat, and the river took him.", to: 'a2b1b_ram' },
        ],
      },
    },
  },
  a2b1a: {
    a2b1a_stand: {
      amb: 'boat_chase',
      shot: 'grant_stands',
      lines: [
        ['GRANT', "It's me he wants. It's been me the whole time.", 'grant_stands', '', 'calm'],
        (s) => (s.f.grantBook ? ['GRANT', "And I've got his book on me. | He'll come close for that.", 'grant_stands', '', 'sly'] : ['GRANT', "Give me the book, Rosa. | He'll come close for that.", 'grant_stands', '', 'sly']),
        ['GRANT', 'Tell Emily it was a bridge.', 'grant_stands', '', 'warm'],
        ['ROSA', 'Grant, sit down. | Grant!', 'rosa_boat', 'splash', 'shock'],
      ],
      next: 'a2b1a_wheel',
    },
    a2b1a_wheel: {
      amb: 'boat_chase',
      shot: 'grant_wheel',
      here: 'ROSA TEO SAM',
      lines: [
        ['VARGAS', 'Grant? What are you... let go of the wheel!', 'grant_wheel', '', 'afraid'],
        ['GRANT', "Friday. We should have had lunch on Friday.", 'grant_wheel', 'motor', 'calm'],
        ['TEO', "The rocks. He's driving them at the rocks!", 'boats_smash', 'crash_wood', 'shock'],
      ],
      next: 'a2b1a_itai',
    },
    a2b1a_itai: {
      card: { title: 'Itai', when: 'Day 3, 5:40 in the evening', where: 'A village on the river', goal: 'Tell them', cost: 0 },
      amb: 'village_evening',
      shot: 'itai_landed',
      lines: [
        ['ANA', "Where's the box, Teo?", 'ana_close', '', 'worry'],
        ['TEO', "It's here, Mama. It's no good. It got too warm.", 'teo_ana', '', 'sad'],
        ['ANA', 'First the river took the fish. Then it took the old men. | Now you tell me this.', 'ana_close', '', 'sad'],
        ['ROSA', "Then tell us what needs carrying. We'll stay, and we'll carry it.", 'rosa_itai', '', 'stern'],
        ['SAM', "My mother used to say, a river doesn't ask you who is right. | It asks you who can swim.", 'sam_village', '', 'tired'],
        ['TEO', "Grant couldn't swim. I asked him once. | He said it never came up.", 'teo_village', '', 'sad'],
      ],
      next: 'end_15',
    },
    end_15: {
      amb: 'river_calm',
      shot: 'bank_two',
      here: 'ROSA TEO',
      lines: [
        ['TEO', 'The medicine was already gone. | He knew that.', 'bank_teo', '', 'worry'],
        ['ROSA', 'He knew.', 'bank_rosa', '', 'sad'],
        ['TEO', 'So who was it for?', 'bank_teo', '', 'sad'],
        ['ROSA', "Us, I think. | I don't think he'd done that before.", 'bank_rosa', '', 'sad'],
      ],
      end: {
        n: 15,
        title: 'The Last Honest Thing',
        text: (s) =>
          `There was nothing left worth dying for when Grant Holloway went into the river, and took Vargas and the book with him. In six years of careful books, it is the only thing he never wrote down. ${s.f.toldGrant ? 'Rosa wrote to Emily, and told her all of it.' : 'Rosa wrote to Emily. It took her a year to write the part about the box.'}`,
        fates: (s) => ({
          ROSA: s.f.toldTeo ? 'Lost the plane to the bank. Teo helped her to drain the oil.' : 'Lost the plane to the bank. She told Teo herself, this time.',
          TEO: 'Home. He carries water for his mother now.',
          SAM: 'Stayed in Itai until the fever had passed.',
          GRANT: 'Went into the river, and stayed there.',
          VARGAS: 'Taken by the river.',
        }),
      },
    },
  },
  a2b1b: {
    a2b1b_ram: {
      amb: 'boat_chase',
      shot: 'ram_turn',
      lines: [
        ['ROSA', "Hold on. We're going to hit him.", 'ram_turn', 'motor', 'stern'],
        ['SAM', 'For what, Rosa? The box is dead!', 'sam_boat', '', 'afraid'],
        ['ROSA', "I know it is. | Hold on.", 'ram_turn', '', 'angry'],
        ['VARGAS', 'No, no, no, you stupid...', 'boats_smash', 'crash_wood', 'afraid'],
        ['TEO', "He's in the water. He's not... | I can't see him.", 'boats_smash', '', 'shock'],
        ['TEO', 'My grandmother said she counts what you take.', 'teo_boat', '', 'worry'],
      ],
      next: 'a2b1b_itai',
    },
    a2b1b_itai: {
      card: { title: 'Itai', when: 'Day 3, 5:40 in the evening', where: 'A village on the river', goal: 'Tell them', cost: 0 },
      amb: 'village_evening',
      shot: 'itai_landed',
      lines: [
        ['ANA', "Where's the box, Teo?", 'ana_close', '', 'worry'],
        ['TEO', "It's here, Mama. It's no good. It got too warm.", 'teo_ana', '', 'sad'],
        ['ANA', 'First the river took the fish. Then it took the old men. | Now you tell me this.', 'ana_close', '', 'sad'],
        ['GRANT', "I can tell you who took the fish. | I wrote it down.", 'grant_itai', '', 'sad'],
        ['ANA', 'We know who he is. | Nobody ever told us what he did.', 'ana_village', '', 'angry'],
        (s) => (s.f.grantBook ? ['GRANT', "It's all in here. I carried it this far.", 'ledger_closeup', '', 'stern'] : ['ROSA', "It's all in here. I carried it this far.", 'ledger_closeup', '', 'stern']),
      ],
      choice: {
        ask: 'The village is listening. What do you do with the ledger?',
        options: [
          { t: 'Read it out loud. All of it.', fx: (s) => (s.f.readOut = true), note: 'It is very quiet around the fire.', after: 'You read the whole ledger out loud to the people of Itai.', to: 'a2b1b_read' },
          { t: 'Send it to Marisol Peña, the way Grant asked.', fx: (s) => (s.f.press = true), note: 'There is a boat at first light.', after: 'You sent the ledger to Marisol Peña, the way Grant asked.', to: 'a2b1b_send' },
        ],
      },
    },
    a2b1b_read: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        ['GRANT', 'March. Sixty liters. April. Sixty liters. May. Sixty liters. | One truck, burned.', 'grant_village', 'paper', 'sad'],
        ['ANA', "Paulo's truck. | You wrote down Paulo's truck.", 'ana_village', '', 'angry'],
        ['GRANT', 'Under repairs.', 'grant_village', '', 'sad'],
      ],
      next: 'end_21',
    },
    a2b1b_send: {
      amb: 'village_night',
      shot: 'village_fire',
      lines: [
        ['ROSA', "There's a boat at first light. I'm taking this to Marisol Peña myself.", 'rosa_village', '', 'stern'],
        ['ANA', 'Good. Let them read about it. | We are not going to wait for them to read about it.', 'ana_village', '', 'angry'],
      ],
      next: 'end_21',
    },
    end_21: {
      amb: 'village_day',
      shot: 'itai_dawn_teo',
      here: 'ROSA TEO',
      lines: [
        ['TEO', "We're going up to the mine tonight. We need people to carry the fuel.", 'teo_dawn', '', 'stern'],
        ['ROSA', 'How much fuel?', 'rosa_dawn_teo', '', 'calm'],
        ['TEO', 'All of it.', 'teo_dawn', '', 'angry'],
      ],
      end: {
        n: 21,
        title: 'Ashes and Water',
        text: (s) =>
          `The river had taken Vargas, and the medicine was gone too. The village buried its dead, and then it walked up the road to the mine, very quietly, in one long line. Rosa carried two cans. ${s.f.readOut ? 'They read the names out again while it burned, one page at a time, and put the pages in.' : 'By the time the newspaper printed the book, there was no mine left to photograph.'}`,
        fates: (s) => ({
          ROSA: 'Carried two cans. Still broke.',
          TEO: 'Lit the match.',
          SAM: 'Treated the burns, and asked no questions.',
          GRANT: s.f.readOut ? 'Stayed. He keeps the books for Itai, and they always add up.' : 'Told a court everything, and changed his name.',
          VARGAS: 'Taken by the river.',
        }),
      },
    },
  },
  a2b2: {
    a2b2_lost: {
      amb: 'night_chase',
      shot: 'rosa_sam_dark',
      here: 'ROSA SAM',
      fx: (s) => (s.f.scattered = true),
      lines: [
        ['ROSA', "Sam, hold on to my neck. | Where's Teo? He was right here.", 'rosa_sam_dark', '', 'afraid'],
        ['SAM', 'He had the box. He went after Grant, I think. Or Grant went after him.', 'sam_dark', '', 'worry'],
        ['SAM', "Listen. The dogs aren't sure either.", 'rosa_sam_dark', 'dogs_far', 'afraid'],
      ],
      choice: {
        ask: 'Teo is somewhere in the dark. Do you call out to him?',
        options: [
          { t: 'Call his name.', fx: (s) => (s.f.called = true), note: 'Everything in the forest stops to listen.', after: 'You called for Teo in the dark, and he followed your voice.', to: 'a2b2_call' },
          { t: 'Stay quiet, and wait for light.', note: 'Six hours is a long time to listen.', after: 'You stayed quiet, and Teo was alone until dawn.', to: 'a2b2_wait' },
        ],
      },
    },
    a2b2_call: {
      amb: 'night_chase',
      shot: 'rosa_sam_dark',
      lines: [
        ['ROSA', 'Teo! | Teo!', 'rosa_sam_dark', '', 'afraid'],
        ['SAM', "They heard that. They're turning. Rosa, move!", 'sam_dark', 'dogs', 'afraid'],
      ],
      next: 'a2b2_dawn',
    },
    a2b2_wait: {
      amb: 'night_quiet',
      shot: 'rosa_sam_dark',
      lines: [
        ['SAM', 'He is seventeen, and he knows this forest better than his own kitchen.', 'sam_dark', '', 'calm'],
        ['ROSA~', "He's afraid of the dark. He told me once. | I laughed.", 'rosa_dark', '', 'sad'],
      ],
      next: 'a2b2_dawn',
    },
    a2b2_dawn: {
      card: { title: 'Every Man for Himself', when: 'Day 3, 5:30 in the morning', where: 'The bank of the Serpa', goal: 'Find the others', cost: 8 },
      here: 'ROSA SAM TEO',
      amb: 'river_flood',
      shot: 'flood_dawn',
      lines: [
        (s) =>
          s.f.called
            ? ['TEO', "I heard you shout. I went the other way round, so they'd follow you. | Sorry.", 'teo_bank', '', 'sly']
            : ['TEO', "I sat in a tree all night. | I counted to ten thousand. Twice.", 'teo_bank', '', 'tired'],
        ['ROSA', 'Are you in one piece?', 'rosa_bank', '', 'afraid'],
        ['TEO', "I am. | I fell down a hill with the box. A long hill.", 'teo_bank', '', 'worry'],
        ['SAM', "Nineteen degrees. | It's just water now. It's just very expensive water.", 'cooler_warm', 'latch', 'sad'],
        ['TEO', "I tied it shut. I did tie it shut. | Rosa. I tied it.", 'teo_bank', '', 'sad'],
        ['ROSA', 'I know you did.', 'rosa_bank', '', 'sad'],
      ],
      next: 'a2b2_boat',
    },
    a2b2_boat: {
      amb: 'river_flood',
      shot: 'grant_leaves',
      fx: (s) => ((s.hours = 0), (s.f.coolerLost = 'warm')),
      lines: [
        ['SAM', "There. On the water. | That's a light suit.", 'grant_leaves', 'motor', 'shock'],
        ['TEO', "He's got a boat! Grant! Hey! We're here! Here!", 'bank_shout', '', 'warm'],
        ['ROSA', "He's seen us. | He's looking right at us.", 'grant_leaves', '', 'worry'],
        ['GRANT~', "They'd have done the same. | No. No, they wouldn't.", 'grant_leaves_close', '', 'sad'],
        ['TEO', "Why isn't he stopping?", 'bank_shout', '', 'worry'],
        ['ROSA', 'I broke the box for that man.', 'rosa_bank', '', 'angry'],
      ],
      next: 'a2b2_itai',
    },
    a2b2_itai: {
      card: { title: 'Itai', when: 'Day 5, in the evening', where: 'A village on the river', goal: 'Tell them', cost: 0 },
      amb: 'village_evening',
      shot: 'itai_landed',
      lines: [
        ['ANA', "Where's the box, Teo?", 'ana_close', '', 'worry'],
        ['TEO', "It's here, Mama. It's no good. It got too warm.", 'teo_ana', '', 'sad'],
        ['ANA', 'You carried it all this way, and it was already empty?', 'ana_close', '', 'shock'],
        ['TEO', "I didn't want you to think I'd put it down.", 'teo_ana', '', 'sad'],
        ['ANA', "Come here. | All of you, come here.", 'ana_close', '', 'sad'],
      ],
      next: 'end_12',
    },
    end_12: {
      amb: 'village_day',
      shot: 'itai_dawn_teo',
      here: 'ROSA TEO',
      lines: [
        ['TEO', "So he's got a boat, and a head start.", 'teo_dawn', '', 'angry'],
        ['ROSA', "And we've got each other.", 'rosa_dawn_teo', '', 'warm'],
        ['TEO', "I'd rather have the boat.", 'teo_dawn', '', 'sly'],
      ],
      end: {
        n: 12,
        title: 'Every Man for Himself',
        text: (s) =>
          `You broke the box to save a man, and he looked at you across the water, and did not stop. Itai has fever and orange water, and the one man who could explain it is a long way downstream. ${s.f.grantBook ? 'He has the book.' : 'Rosa still has his book, and nobody will take her calls.'} Everybody walked out of the forest alive.`,
        fates: () => ({
          ROSA: 'Still looking at every boat.',
          TEO: 'Home, with his mother. She got better by herself.',
          SAM: 'Stayed in Itai until the fever had passed.',
          GRANT: 'Gone. Nobody has heard from him.',
          VARGAS: 'Still having his coffee at eight.',
        }),
      },
    },
  },
};
